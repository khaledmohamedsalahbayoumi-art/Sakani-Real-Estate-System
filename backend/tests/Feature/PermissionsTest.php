<?php

namespace Tests\Feature;

use App\Models\ContactMessage;
use App\Models\NeedRequest;
use App\Models\Reservation;
use App\Models\User;
use App\Support\Permissions;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Tests\Concerns\MakesSakaniData;
use Tests\TestCase;

class PermissionsTest extends TestCase
{
    use MakesSakaniData, RefreshDatabase;

    /** @param array<int, string> $permissions */
    private function makeSupervisor(array $permissions): User
    {
        $user = $this->makeAdmin('supervisor-'.uniqid(), role: User::ROLE_MODERATOR);
        $user->update(['permissions' => $permissions]);

        return $user;
    }

    /** One request per permission; ids are missing on purpose, only the 403 matters. */
    private function requestsByPermission(): array
    {
        return [
            Permissions::PROPERTIES_MANAGE => [['POST', 'properties'], ['PUT', 'properties/999'], ['POST', 'property-images'], ['DELETE', 'property-images/999'], ['PUT', 'properties/999/images/order'], ['POST', 'amenities'], ['POST', 'cloudinary/signature']],
            Permissions::PROPERTIES_DELETE => [['DELETE', 'properties/999'], ['DELETE', 'amenities/999']],
            Permissions::CATEGORIES_MANAGE => [['POST', 'categories'], ['DELETE', 'categories/999'], ['POST', 'property-types']],
            Permissions::LOCATIONS_MANAGE => [['POST', 'locations'], ['DELETE', 'locations/999']],
            Permissions::RESERVATIONS_MANAGE => [['GET', 'reservations'], ['GET', 'reservations/assignees'], ['GET', 'reservations/999/notes'], ['POST', 'reservations/999/notes'], ['PUT', 'reservations/999']],
            Permissions::RESERVATIONS_DELETE => [['DELETE', 'reservations/999']],
            Permissions::NEEDS_MANAGE => [['GET', 'need-requests'], ['GET', 'need-requests/assignees'], ['GET', 'need-requests/999/matches'], ['GET', 'need-requests/for-property/999'], ['POST', 'need-requests/999/notes'], ['PUT', 'need-requests/999']],
            Permissions::NEEDS_DELETE => [['DELETE', 'need-requests/999']],
            Permissions::MESSAGES_MANAGE => [['GET', 'contact-messages'], ['PUT', 'contact-messages/999']],
            Permissions::MESSAGES_DELETE => [['DELETE', 'contact-messages/999']],
            Permissions::SUBMISSIONS_MANAGE => [['GET', 'property-submissions'], ['GET', 'property-submissions/999/images/0'], ['POST', 'property-submissions/999/approve'], ['POST', 'property-submissions/999/reject']],
            Permissions::SUBMISSIONS_DELETE => [['DELETE', 'property-submissions/999']],
            Permissions::STATISTICS_VIEW => [['GET', 'statistics']],
            Permissions::SITE_TEXTS_MANAGE => [['PUT', 'site-texts']],
            Permissions::SETTINGS_MANAGE => [['PUT', 'settings/999']],
        ];
    }

    public function test_each_permission_opens_its_own_routes_and_nothing_else(): void
    {
        $requests = $this->requestsByPermission();
        $this->assertSame(Permissions::ALL, array_keys($requests));

        foreach (Permissions::ALL as $held) {
            $this->actingAs($this->makeSupervisor([$held]), 'sanctum');

            foreach ($requests as $needed => $calls) {
                foreach ($calls as [$method, $path]) {
                    $status = $this->json($method, "/api/{$path}")->status();
                    $this->assertSame($held !== $needed, $status === 403, "{$held} on {$method} {$path}: {$status}");
                }
            }
        }
    }

    public function test_every_signed_in_route_checks_the_account(): void
    {
        $unchecked = collect(Route::getRoutes()->getRoutes())
            ->filter(fn ($route) => in_array('auth:sanctum', $route->gatherMiddleware(), true))
            ->reject(fn ($route) => collect($route->gatherMiddleware())
                ->contains(fn ($name) => $name === 'admin' || str_starts_with($name, 'staff')))
            ->map->uri();

        $this->assertSame([], $unchecked->values()->all());
    }

    public function test_supervisor_can_never_manage_accounts(): void
    {
        $supervisor = $this->makeSupervisor(Permissions::ALL);
        $this->actingAs($supervisor, 'sanctum');

        $this->deleteJson('/api/settings/1')->assertForbidden();
        $this->getJson('/api/users')->assertForbidden();
        $this->postJson('/api/users', [])->assertForbidden();
        $this->putJson("/api/users/{$supervisor->id}", ['role' => 'admin'])->assertForbidden();
        $this->deleteJson("/api/users/{$supervisor->id}")->assertForbidden();

        $this->putJson('/api/admin/credentials', [
            'username' => $supervisor->username, 'current_password' => self::password(),
            'role' => 'admin', 'permissions' => [], 'position' => 'x',
        ])->assertOk();
        $this->assertSame(User::ROLE_MODERATOR, $supervisor->fresh()->role);
        $this->assertSame(Permissions::ALL, $supervisor->fresh()->permissions);
    }

    public function test_supervisor_without_permissions_and_unknown_roles_get_nothing(): void
    {
        $this->actingAs($this->makeSupervisor([]), 'sanctum');
        $this->getJson('/api/user')->assertOk();
        $this->getJson('/api/reservations')->assertForbidden();

        $this->actingAs($this->makeAdmin('stranger', role: 'other'), 'sanctum');
        $this->getJson('/api/user')->assertForbidden();
    }

    public function test_admin_creates_a_supervisor_with_a_position_and_permissions(): void
    {
        $this->actingAs($this->makeAdmin(), 'sanctum');
        $form = ['username' => 'sara', 'password' => self::password('six', 6), 'current_password' => self::password(), 'role' => 'moderator'];

        $this->postJson('/api/users', $form)->assertJsonValidationErrors('permissions');
        $this->postJson('/api/users', $form + ['permissions' => []])->assertJsonValidationErrors('permissions');
        $this->postJson('/api/users', $form + ['permissions' => ['users.manage']])->assertJsonValidationErrors('permissions.0');
        $this->postJson('/api/users', ['role' => null] + $form)->assertJsonValidationErrors('role');

        $this->postJson('/api/users', $form + ['position' => 'مسؤول مبيعات', 'permissions' => [Permissions::PROPERTIES_DELETE]])
            ->assertCreated()
            ->assertJsonPath('user.position', 'مسؤول مبيعات')
            ->assertJsonPath('user.permissions', [Permissions::PROPERTIES_MANAGE, Permissions::PROPERTIES_DELETE]);
    }

    public function test_removed_permission_stops_working_at_once_and_admins_store_none(): void
    {
        $supervisor = $this->makeSupervisor([Permissions::STATISTICS_VIEW, Permissions::NEEDS_MANAGE]);
        $token = $supervisor->createToken('t')->plainTextToken;
        $form = ['username' => $supervisor->username, 'current_password' => self::password()];

        $this->actingAs($this->makeAdmin(), 'sanctum');
        $this->putJson("/api/users/{$supervisor->id}", $form)->assertOk();
        $this->assertCount(2, $supervisor->fresh()->permissions);
        $this->putJson("/api/users/{$supervisor->id}", $form + ['permissions' => []])->assertJsonValidationErrors('permissions');
        $this->putJson("/api/users/{$supervisor->id}", $form + ['permissions' => [Permissions::NEEDS_MANAGE]])->assertOk();

        $this->app['auth']->forgetGuards();
        $this->withToken($token)->getJson('/api/statistics')->assertForbidden();
        $this->withToken($token)->getJson('/api/need-requests')->assertOk();

        $this->actingAs(User::firstWhere('role', 'admin'), 'sanctum');
        $this->putJson("/api/users/{$supervisor->id}", $form + ['role' => 'admin'])->assertOk();
        $this->assertNull($supervisor->fresh()->permissions);
    }

    public function test_shared_pages_hide_customers_the_supervisor_may_not_see(): void
    {
        $property = $this->makeProperty();
        Reservation::create(['property_id' => $property->id, 'name' => 'عميل الحجز', 'phone' => '01000000001', 'status' => 'pending']);
        NeedRequest::forceCreate(['name' => 'عميل الطلب', 'phone' => '01000000002', 'listing_type' => 'buy', 'property_type' => 'شقة', 'location' => 'شطا', 'budget' => 1000, 'status' => 'pending']);
        ContactMessage::forceCreate(['name' => 'عميل الرسالة', 'phone' => '01000000003', 'message' => 'سؤال', 'status' => 'new']);

        $this->actingAs($this->makeSupervisor([Permissions::STATISTICS_VIEW, Permissions::NEEDS_MANAGE]), 'sanctum');

        $this->getJson('/api/notifications')->assertOk()
            ->assertJsonCount(1, 'notifications')->assertJsonPath('notifications.0.client_name', 'عميل الطلب');
        $this->getJson('/api/dashboard')->assertOk()
            ->assertJsonPath('recent_reservations', [])->assertJsonPath('counts.reservations', 0);
        $names = collect($this->getJson('/api/statistics')->assertOk()->json('recent_activity'))->pluck('description');
        $this->assertFalse($names->contains('عميل الحجز'));

        $this->app['auth']->forgetGuards();
        $this->actingAs($this->makeAdmin(), 'sanctum');
        $this->getJson('/api/notifications')->assertJsonCount(3, 'notifications');
        $this->getJson('/api/dashboard')->assertJsonCount(1, 'recent_reservations');
    }
}
