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
        $this->makeAdmin('khaled', 'right-password-1');

        $this->postJson('/api/login', ['username' => 'khaled', 'password' => 'right-password-1'])
            ->assertOk()
            ->assertJsonStructure(['token']);
    }

    public function test_account_locks_after_five_wrong_passwords(): void
    {
        $this->makeAdmin('khaled', 'right-password-1');

        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/login', ['username' => 'khaled', 'password' => 'wrong'])->assertStatus(401);
        }

        $this->postJson('/api/login', ['username' => 'khaled', 'password' => 'right-password-1'])
            ->assertStatus(429)
            ->assertJsonPath('locked', true);
    }

    public function test_lock_on_one_account_does_not_block_another_account(): void
    {
        $this->makeAdmin('khaled', 'right-password-1');
        $this->makeAdmin('ahmed', 'other-password-1');

        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/login', ['username' => 'khaled', 'password' => 'wrong']);
        }

        $this->postJson('/api/login', ['username' => 'ahmed', 'password' => 'other-password-1'])->assertOk();
    }

    public function test_admin_routes_reject_guests_and_non_admins(): void
    {
        $this->getJson('/api/statistics')->assertStatus(401);

        $moderator = $this->makeAdmin('mod', 'pass-12345', 'moderator');
        $this->actingAs($moderator, 'sanctum')->getJson('/api/statistics')->assertStatus(403);
    }
}
