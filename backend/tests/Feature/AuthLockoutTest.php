<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\MakesSakaniData;
use Tests\TestCase;

class AuthLockoutTest extends TestCase
{
    use MakesSakaniData, RefreshDatabase;

    public function test_correct_credentials_return_a_token(): void
    {
        $this->makeAdmin('khaled', self::password());

        $this->postJson('/api/login', ['username' => 'khaled', 'password' => self::password()])
            ->assertOk()
            ->assertJsonStructure(['token']);
    }

    public function test_account_locks_after_five_wrong_passwords(): void
    {
        $this->makeAdmin('khaled', self::password());

        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/login', ['username' => 'khaled', 'password' => 'wrong'])->assertStatus(401);
        }

        $this->postJson('/api/login', ['username' => 'khaled', 'password' => self::password()])
            ->assertStatus(429)
            ->assertJsonPath('locked', true);
    }

    public function test_lock_on_one_account_does_not_block_another_account(): void
    {
        $this->makeAdmin('khaled', self::password());
        $this->makeAdmin('ahmed', self::password('other'));

        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/login', ['username' => 'khaled', 'password' => 'wrong']);
        }

        $this->postJson('/api/login', ['username' => 'ahmed', 'password' => self::password('other')])->assertOk();
    }

    public function test_admin_routes_reject_guests_and_non_admins(): void
    {
        $this->getJson('/api/statistics')->assertStatus(401);

        $moderator = $this->makeAdmin('mod', 'pass-12345', 'moderator');
        $this->actingAs($moderator, 'sanctum')->getJson('/api/statistics')->assertStatus(403);
    }
}
