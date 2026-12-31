<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\LeadNote;
use App\Models\NeedRequest;
use App\Models\Reservation;
use App\Models\User;
use App\Support\LeadStage;
use App\Support\Permissions;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\MakesSakaniData;
use Tests\TestCase;

class LeadFollowUpTest extends TestCase
{
    use MakesSakaniData, RefreshDatabase;

    private function makeReservation(array $overrides = []): Reservation
    {
        return Reservation::create(array_merge([
            'property_id' => $this->makeProperty()->id, 'name' => 'منى', 'phone' => '01000000000',
        ], $overrides));
    }

    private function makeNeed(array $overrides = []): NeedRequest
    {
        return NeedRequest::create(array_merge([
            'name' => 'سامي', 'phone' => '01111111111', 'listing_type' => 'rent',
            'property_type' => 'شقه', 'location' => 'دمياط الجديده', 'budget' => 5000,
        ], $overrides));
    }

    private function makeSupervisor(string $name, array $permissions): User
    {
        $user = $this->makeAdmin($name, role: User::ROLE_MODERATOR);
        $user->update(['permissions' => $permissions]);

        return $user;
    }

    public function test_requests_move_through_every_stage_with_a_follow_up_date(): void
    {
        $this->actingAs($this->makeAdmin(), 'sanctum');

        foreach (['reservations' => $this->makeReservation(), 'need-requests' => $this->makeNeed()] as $path => $lead) {
            foreach (array_keys(LeadStage::LABELS) as $stage) {
                $this->putJson("/api/{$path}/{$lead->id}", ['status' => $stage, 'follow_up_at' => '2030-01-05'])
                    ->assertOk()
                    ->assertJsonPath('data.status', $stage)
                    ->assertJsonPath('data.follow_up_at', '2030-01-05');
            }
            $this->putJson("/api/{$path}/{$lead->id}", ['status' => 'whatever'])->assertStatus(422);
            $this->putJson("/api/{$path}/{$lead->id}", ['follow_up_at' => null])
                ->assertOk()->assertJsonPath('data.status', LeadStage::CANCELLED)->assertJsonPath('data.follow_up_at', null);
        }
    }

    public function test_notes_carry_their_author_and_go_with_the_request(): void
    {
        $this->actingAs($this->makeAdmin('boss'), 'sanctum');
        $reservation = $this->makeReservation();
        $need = $this->makeNeed(['notes' => 'ملاحظة العميل']);

        $this->postJson("/api/reservations/{$reservation->id}/notes", ['body' => 'هيرد بكرة'])
            ->assertCreated()->assertJsonPath('data.author', 'boss');
        $this->postJson("/api/reservations/{$reservation->id}/notes", ['body' => ''])->assertStatus(422);
        $this->postJson("/api/need-requests/{$need->id}/notes", ['body' => 'عايز دور أول'])->assertCreated();

        $this->getJson("/api/reservations/{$reservation->id}/notes")->assertOk()->assertJsonCount(1);
        $this->getJson("/api/need-requests/{$need->id}")->assertJsonPath('notes', 'ملاحظة العميل');
        $this->getJson('/api/reservations')->assertJsonPath('0.staff_notes_count', 1);

        // Deleting the property takes its reservations and their notes along.
        $this->deleteJson("/api/properties/{$reservation->property_id}")->assertOk();
        $this->assertSame(1, LeadNote::count());
        $this->assertDatabaseMissing('reservations', ['id' => $reservation->id]);
    }

    public function test_admin_assigns_and_supervisors_only_take_free_requests(): void
    {
        $admin = $this->makeAdmin();
        $sales = $this->makeSupervisor('sales', [Permissions::RESERVATIONS_MANAGE]);
        $other = $this->makeSupervisor('other', [Permissions::RESERVATIONS_MANAGE]);
        $writer = $this->makeSupervisor('writer', [Permissions::SITE_TEXTS_MANAGE]);
        $url = '/api/reservations/'.$this->makeReservation()->id;

        $this->actingAs($admin, 'sanctum');
        $this->assertEqualsCanonicalizing(
            ['admin', 'sales', 'other'],
            array_column($this->getJson('/api/reservations/assignees')->assertOk()->json(), 'username'),
        );
        $this->putJson($url, ['assigned_to' => $writer->id])->assertStatus(422);
        $this->putJson($url, ['assigned_to' => $other->id])->assertOk()->assertJsonPath('data.assignee.username', 'other');

        $this->actingAs($sales, 'sanctum');
        $this->putJson($url, ['assigned_to' => $sales->id])->assertForbidden();
        $this->putJson($url, ['assigned_to' => null])->assertForbidden();

        $this->actingAs($other, 'sanctum');
        $this->putJson($url, ['assigned_to' => $sales->id])->assertForbidden();
        $this->putJson($url, ['assigned_to' => null])->assertOk();

        $this->actingAs($sales, 'sanctum');
        $this->putJson($url, ['assigned_to' => $sales->id])->assertOk()->assertJsonPath('data.assigned_to', $sales->id);

        // Removing the account frees its requests.
        $sales->delete();
        $this->assertNull(Reservation::first()->assigned_to);
    }

    public function test_need_requests_match_properties_despite_spelling(): void
    {
        $this->actingAs($this->makeAdmin(), 'sanctum');
        $best = $this->makeProperty(['price' => 5200]);
        $this->makeProperty(['price' => 9000]);
        $this->makeProperty(['status' => 'rented']);
        $forSale = $this->makeProperty();
        $forSale->update(['category_id' => Category::forceCreate(['name' => 'بيع', 'slug' => 'sell'])->id]);
        $need = $this->makeNeed(['rooms' => 4]);

        $matches = $this->getJson("/api/need-requests/{$need->id}/matches")->assertOk()->json();
        $this->assertSame([$best->id], array_column($matches, 'id'));
        $this->assertSame(['location', 'type', 'area'], $matches[0]['matched']);

        $this->makeNeed(['status' => LeadStage::CLOSED]);
        $this->makeNeed(['location' => 'القاهرة', 'property_type' => 'فيلا']);
        $found = $this->getJson("/api/need-requests/for-property/{$best->id}")->assertOk()->json();
        $this->assertSame([$need->id], array_column($found, 'id'));
    }

    public function test_visitors_book_viewings_in_working_hours_once_per_slot(): void
    {
        $property = $this->makeProperty();
        $book = fn (?string $time) => $this->postJson('/api/reservations', [
            'property_id' => $property->id, 'name' => 'منى', 'phone' => '01000000000', 'viewing_at' => $time,
            'status' => 'closed', 'assigned_to' => 1,
        ]);
        $day = now('Africa/Cairo')->addDays(3)->format('Y-m-d');
        $this->withoutMiddleware(\Illuminate\Routing\Middleware\ThrottleRequests::class);

        $book("{$day}T12:00")->assertCreated()
            ->assertJsonPath('data.viewing_at', "{$day}T12:00")
            ->assertJsonPath('data.status', 'pending')
            ->assertJsonMissingPath('data.assigned_to');
        $book("{$day}T12:00")->assertStatus(422);
        $book("{$day}T12:01")->assertStatus(422);
        $book("{$day}T03:00")->assertStatus(422);
        $book('2020-01-01T12:00')->assertStatus(422);
        $book(now()->addYear()->format('Y-m-d').'T12:00')->assertStatus(422);
        $book('nonsense')->assertStatus(422);
        $book(null)->assertCreated();

        Reservation::first()->update(['status' => LeadStage::CANCELLED]);
        $book("{$day}T12:00")->assertCreated();
    }
}
