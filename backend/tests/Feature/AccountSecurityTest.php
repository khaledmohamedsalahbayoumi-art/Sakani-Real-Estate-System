<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\MakesSakaniData;
use Tests\TestCase;

class AccountSecurityTest extends TestCase
{
    use MakesSakaniData, RefreshDatabase;

    private const PASSWORD = 'secret-pass-123';
    private const NEW_PASSWORD = 'brand-new-pass-9';

    private function signIn(User $user): string
    {
        return $user->createToken('admin-token')->plainTextToken;
    }

    public function test_changing_own_credentials_needs_the_current_password(): void
    {
        $this->withToken($this->signIn($this->makeAdmin()));
        $payload = [
            'username' => 'admin',
            'password' => self::NEW_PASSWORD,
            'password_confirmation' => self::NEW_PASSWORD,
        ];

        $this->putJson('/api/admin/credentials', $payload)
            ->assertStatus(422)->assertJsonValidationErrors('current_password');
        $this->putJson('/api/admin/credentials', $payload + ['current_password' => 'wrong'])
            ->assertStatus(422)->assertJsonValidationErrors('current_password');
        $this->putJson('/api/admin/credentials', $payload + ['current_password' => self::PASSWORD])
            ->assertOk();
    }

    public function test_new_password_needs_at_least_six_characters(): void
    {
        $this->withToken($this->signIn($this->makeAdmin()));
        $change = fn (string $password) => $this->putJson('/api/admin/credentials', [
            'username' => 'admin',
            'current_password' => self::PASSWORD,
            'password' => $password,
            'password_confirmation' => $password,
        ]);

        $change('ab12c')->assertStatus(422)->assertJsonValidationErrors('password');
        $change('ab12cd')->assertOk();

        $user = ['username' => 'new', 'role' => 'admin', 'current_password' => 'ab12cd'];
        $this->postJson('/api/users', $user + ['password' => 'ab12c'])
            ->assertStatus(422)->assertJsonValidationErrors('password');
        $this->postJson('/api/users', $user + ['password' => 'ab12cd'])->assertCreated();
    }

    public function test_managing_users_needs_the_acting_admins_password(): void
    {
        $other = $this->makeAdmin('other');
        $this->withToken($this->signIn($this->makeAdmin()));

        $this->postJson('/api/users', ['username' => 'new', 'password' => self::NEW_PASSWORD])
            ->assertStatus(422)->assertJsonValidationErrors('current_password');
        $this->putJson("/api/users/{$other->id}", ['username' => 'other', 'password' => self::NEW_PASSWORD])
            ->assertStatus(422)->assertJsonValidationErrors('current_password');

        $this->assertDatabaseMissing('users', ['username' => 'new']);

        $this->deleteJson("/api/users/{$other->id}")
            ->assertStatus(422)->assertJsonValidationErrors('current_password');
        $this->assertDatabaseHas('users', ['id' => $other->id]);
        $this->deleteJson("/api/users/{$other->id}", ['current_password' => self::PASSWORD])->assertOk();
    }

    public function test_username_can_change_without_a_new_password(): void
    {
        $admin = $this->makeAdmin();
        $this->withToken($this->signIn($admin));

        $this->putJson('/api/admin/credentials', [
            'username' => 'renamed', 'password' => '', 'password_confirmation' => '',
            'current_password' => self::PASSWORD,
        ])->assertOk();

        $this->assertSame('renamed', $admin->fresh()->username);
        $this->postJson('/api/login', ['username' => 'renamed', 'password' => self::PASSWORD])->assertOk();
    }

    public function test_successful_logins_do_not_use_up_the_limit(): void
    {
        $this->makeAdmin();

        for ($i = 0; $i < 25; $i++) {
            $this->postJson('/api/login', ['username' => 'admin', 'password' => self::PASSWORD])->assertOk();
        }
    }

    public function test_five_wrong_passwords_lock_login_for_three_minutes_from_the_last_one(): void
    {
        $this->makeAdmin();
        $try = fn (string $password) => $this->postJson('/api/login', ['username' => 'admin', 'password' => $password]);

        foreach (range(1, 4) as $ignored) {
            $try('wrong')->assertStatus(401);
        }
        $this->travel(2)->minutes();
        $try('wrong')->assertStatus(401);

        $this->travel(170)->seconds();
        $try(self::PASSWORD)->assertStatus(429)->assertJsonPath('locked', true);

        $this->travel(11)->seconds();
        $try(self::PASSWORD)->assertOk();
    }

    public function test_password_reset_or_demotion_signs_the_user_out(): void
    {
        $this->withToken($this->signIn($this->makeAdmin()));
        $changes = [
            'reset' => ['password' => self::NEW_PASSWORD],
            'demoted' => ['role' => 'moderator'],
        ];

        foreach ($changes as $name => $change) {
            $target = $this->makeAdmin($name);
            $this->signIn($target);

            $this->putJson("/api/users/{$target->id}", $change + [
                'username' => $name,
                'current_password' => self::PASSWORD,
            ])->assertOk();

            $this->assertSame(0, $target->tokens()->count(), $name);
        }
    }

    public function test_changing_own_password_from_users_page_keeps_only_this_session(): void
    {
        $admin = $this->makeAdmin();
        $this->signIn($admin);
        $this->withToken($this->signIn($admin));

        $this->putJson("/api/users/{$admin->id}", [
            'username' => 'admin',
            'password' => self::NEW_PASSWORD,
            'current_password' => self::PASSWORD,
        ])->assertOk();

        $this->assertSame(1, $admin->tokens()->count());
        $this->getJson('/api/user')->assertOk();
    }

    public function test_admin_cannot_change_their_own_role(): void
    {
        $admin = $this->makeAdmin();
        $this->withToken($this->signIn($admin));

        $this->putJson("/api/users/{$admin->id}", [
            'username' => 'admin',
            'role' => 'moderator',
            'current_password' => self::PASSWORD,
        ])->assertStatus(422)->assertJsonValidationErrors('role');

        $this->assertSame('admin', $admin->fresh()->role);
    }

    public function test_password_guessing_with_a_stolen_session_is_rate_limited(): void
    {
        $this->withToken($this->signIn($this->makeAdmin()));

        for ($i = 0; $i < 10; $i++) {
            $this->putJson('/api/admin/credentials', ['current_password' => "guess-{$i}"])->assertStatus(422);
        }

        $this->putJson('/api/admin/credentials', ['current_password' => 'guess'])->assertStatus(429);
    }
}
