<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\Concerns\MakesSakaniData;
use Tests\TestCase;

class SecurityHardeningTest extends TestCase
{
    use MakesSakaniData, RefreshDatabase;

    public function test_cors_allows_the_site_and_refuses_other_origins(): void
    {
        $this->getJson('/api/locations', ['Origin' => 'http://localhost:5173'])
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:5173');

        $this->getJson('/api/locations', ['Origin' => 'https://evil.example'])
            ->assertHeaderMissing('Access-Control-Allow-Origin');
    }

    public function test_public_reads_are_rate_limited_per_visitor(): void
    {
        for ($i = 0; $i < 120; $i++) {
            $this->getJson('/api/locations')->assertOk();
        }

        $this->getJson('/api/locations')->assertStatus(429);
    }

    public function test_settings_reject_non_https_social_links(): void
    {
        Sanctum::actingAs($this->makeAdmin());

        $this->putJson('/api/settings/1', ['facebook' => 'javascript:alert(1)'])
            ->assertStatus(422)
            ->assertJsonValidationErrors('facebook');

        $this->putJson('/api/settings/1', ['whatsapp' => '<b>01000</b>'])
            ->assertStatus(422)
            ->assertJsonValidationErrors('whatsapp');

        $this->putJson('/api/settings/1', [
            'facebook' => 'https://facebook.com/sakani',
            'whatsapp' => '+20 1001234567',
        ])->assertOk();
    }

    public function test_new_admin_passwords_need_ten_characters(): void
    {
        Sanctum::actingAs($this->makeAdmin());

        $this->postJson('/api/users', ['username' => 'short', 'password' => 'abc12345'])
            ->assertStatus(422)
            ->assertJsonValidationErrors('password');

        $this->postJson('/api/users', [
            'username' => 'long', 'password' => 'long-enough-1', 'current_password' => 'secret-pass-123',
        ])
            ->assertSuccessful();
    }
}
