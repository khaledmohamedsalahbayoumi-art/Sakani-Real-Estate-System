<?php

namespace Tests\Feature;

use App\Models\ActivityLog;
use App\Models\Category;
use App\Models\Property;
use App\Models\PropertyImage;
use App\Models\PropertySubmission;
use App\Models\User;
use App\Support\Permissions;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\Concerns\MakesSakaniData;
use Tests\TestCase;

class PropertyOffersAndActivityTest extends TestCase
{
    use MakesSakaniData, RefreshDatabase;

    /** @return array<string, mixed> */
    private function offer(array $overrides = []): array
    {
        $sample = $this->makeProperty();

        return array_merge([
            'name' => 'حسن', 'phone' => '01222222222', 'listing_type' => 'rent',
            'property_type_id' => $sample->property_type_id, 'location_id' => $sample->location_id,
            'description' => 'شقة بحري', 'price' => 7000, 'area' => 110, 'rooms' => 3, 'bathrooms' => 2,
        ], $overrides);
    }

    public function test_an_offer_stays_private_until_staff_publish_it(): void
    {
        Storage::fake('local');
        Storage::fake('public');
        $this->post('/api/property-submissions', $this->offer([
            'images' => [UploadedFile::fake()->image('a.png'), UploadedFile::fake()->image('b.png')],
            'status' => 'approved',
        ]), ['Accept' => 'application/json'])->assertCreated()->assertJsonMissingPath('data');

        $submission = PropertySubmission::sole();
        $this->assertSame('pending', $submission->status);
        $this->assertSame(1, Property::count());
        Storage::disk('public')->assertDirectoryEmpty('/');
        $this->getJson("/api/property-submissions/{$submission->id}/images/0")->assertUnauthorized();

        $this->actingAs($this->makeAdmin(), 'sanctum');
        $this->getJson('/api/property-submissions')->assertOk()
            ->assertJsonPath('0.images_count', 2)->assertJsonMissingPath('0.images');
        $this->get("/api/property-submissions/{$submission->id}/images/0")->assertOk()->assertHeader('Content-Type', 'image/png');
        $this->getJson("/api/property-submissions/{$submission->id}/images/7")->assertNotFound();

        $approval = ['title' => 'شقة 110 متر', 'description' => 'وصف منقح', 'price' => 6500];
        $id = $this->postJson("/api/property-submissions/{$submission->id}/approve", $approval)
            ->assertOk()->assertJsonCount(2, 'data.images')->json('data.id');
        $this->getJson("/api/properties/{$id}")->assertOk()
            ->assertJsonPath('title', 'شقة 110 متر')->assertJsonPath('category.name', 'إيجار')
            ->assertDontSee('01222222222');
        $this->assertCount(2, Storage::disk('public')->files('properties'));
        $this->postJson("/api/property-submissions/{$submission->id}/approve", $approval)->assertStatus(422);
        $this->assertSame(2, Property::count());
    }

    public function test_bad_offers_are_refused_and_rejected_ones_lose_their_photos(): void
    {
        Storage::fake('local');
        $send = fn (array $data) => $this->post('/api/property-submissions', $data, ['Accept' => 'application/json']);
        $this->withoutMiddleware(\Illuminate\Routing\Middleware\ThrottleRequests::class);

        $send($this->offer(['phone' => '123']))->assertStatus(422);
        $send($this->offer(['images' => [UploadedFile::fake()->create('x.php', 5, 'text/php')]]))->assertStatus(422);
        $send($this->offer(['images' => [UploadedFile::fake()->createWithContent('x.svg', '<svg xmlns="http://www.w3.org/2000/svg"/>')]]))->assertStatus(422);
        $send($this->offer(['images' => array_fill(0, 7, UploadedFile::fake()->image('a.png'))]))->assertStatus(422);
        $this->assertSame(0, PropertySubmission::count());

        $send($this->offer(['images' => [UploadedFile::fake()->image('a.png')]]))->assertCreated();
        $this->actingAs($this->makeAdmin(), 'sanctum');
        $this->postJson('/api/property-submissions/'.PropertySubmission::sole()->id.'/reject')
            ->assertOk()->assertJsonPath('data.images_count', 0);
        $this->assertSame([], Storage::disk('local')->allFiles());
    }

    public function test_an_offer_with_a_lost_photo_is_not_half_published(): void
    {
        Storage::fake('local');
        Storage::fake('public');
        $offer = $this->offer(['images' => [UploadedFile::fake()->image('a.png'), UploadedFile::fake()->image('b.png')]]);
        $this->post('/api/property-submissions', $offer, ['Accept' => 'application/json'])->assertCreated();
        $submission = PropertySubmission::sole();
        Storage::disk('local')->delete($submission->images[1]);

        $this->actingAs($this->makeAdmin(), 'sanctum')
            ->postJson("/api/property-submissions/{$submission->id}/approve", ['title' => 'أ', 'description' => 'ب', 'price' => 5])
            ->assertStatus(500);

        $this->assertSame(1, Property::count());
        $this->assertSame('pending', $submission->fresh()->status);
        $this->assertSame([], Storage::disk('public')->allFiles());
    }

    public function test_offers_have_their_own_tighter_limit(): void
    {
        for ($i = 0; $i < 3; $i++) {
            $this->postJson('/api/property-submissions', [])->assertStatus(422);
        }
        $this->postJson('/api/property-submissions', [])->assertStatus(429);
        $this->postJson('/api/contact-messages', [])->assertStatus(422);
    }

    public function test_photos_can_be_reordered_and_new_ones_go_last(): void
    {
        $this->actingAs($this->makeAdmin(), 'sanctum');
        $property = $this->makeProperty();
        $add = fn (string $name) => $this->postJson('/api/property-images', [
            'property_id' => $property->id, 'image_url' => "https://example.com/{$name}.jpg",
        ])->assertCreated()->json('data.id');
        [$a, $b, $c] = [$add('a'), $add('b'), $add('c')];
        $foreign = PropertyImage::create(['property_id' => $this->makeProperty()->id, 'image_url' => 'https://example.com/z.jpg', 'image_public_id' => 'z']);

        $this->putJson("/api/properties/{$property->id}/images/order", ['ids' => [$c, $foreign->id, $a]])->assertOk();
        $this->putJson("/api/properties/{$property->id}/images/order", ['ids' => [$c, $a, $b]])->assertOk();
        $this->assertSame(1, ActivityLog::whereJsonContains('changes', 'images_order')->count());
        $d = $add('d');
        $this->assertSame([$c, $a, $b, $d], array_column($this->getJson("/api/properties/{$property->id}")->json('images'), 'id'));
        $this->assertSame(0, $foreign->fresh()->sort_order);
    }

    public function test_properties_have_a_code_that_search_understands(): void
    {
        $property = $this->makeProperty();
        $this->makeProperty();
        $code = 'SK-'.($property->id + 100);

        $this->getJson("/api/properties/{$property->id}")->assertJsonPath('code', $code);
        foreach ([$code, strtolower(str_replace('-', '', $code))] as $typed) {
            $this->assertSame([$property->id], array_column($this->getJson('/api/properties?q='.$typed)->json(), 'id'));
        }
    }

    public function test_activity_log_names_who_did_what_without_values(): void
    {
        $property = $this->makeProperty();
        $this->postJson("/api/properties/{$property->id}/view")->assertOk();
        $this->postJson('/api/reservations', ['property_id' => $property->id, 'name' => 'منى', 'phone' => '01000000000'])->assertCreated();
        $this->assertSame(0, ActivityLog::count());

        $editor = $this->makeAdmin('editor', role: User::ROLE_MODERATOR);
        $editor->update(['permissions' => Permissions::ALL]);
        $this->actingAs($editor, 'sanctum');
        $this->putJson("/api/properties/{$property->id}", ['price' => 777123])->assertOk();
        $this->putJson("/api/properties/{$property->id}", ['price' => 777123])->assertOk();
        $this->getJson('/api/activity-logs')->assertForbidden();

        $admin = $this->makeAdmin();
        $this->actingAs($admin, 'sanctum');
        $this->deleteJson("/api/users/{$editor->id}", ['current_password' => self::password()])->assertOk();
        $this->getJson('/api/activity-logs?subject_type=property')->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.username', 'editor')
            ->assertJsonPath('data.0.action', 'updated')
            ->assertJsonPath('data.0.changes', ['price'])
            ->assertDontSee('777123');
        $this->getJson('/api/activity-logs?subject_type=user')->assertJsonPath('data.0.action', 'deleted');
    }
}
