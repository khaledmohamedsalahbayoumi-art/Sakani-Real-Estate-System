<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\Concerns\MakesSakaniData;
use Tests\TestCase;

class SiteTextsTest extends TestCase
{
    use MakesSakaniData, RefreshDatabase;

    public function test_store_gets_an_empty_map_before_any_edit(): void
    {
        $this->getJson('/api/site-texts')
            ->assertOk()
            ->assertExactJson(['data' => []]);
    }

    public function test_admin_edits_show_on_the_store_and_empty_values_restore_the_original(): void
    {
        Sanctum::actingAs($this->makeAdmin());

        $this->putJson('/api/site-texts', ['texts' => [
            ['key' => 'الرئيسية', 'ar' => 'البداية', 'en' => 'Start'],
            ['key' => 'تواصل معنا', 'ar' => '', 'en' => 'Talk to us'],
        ]])->assertOk();

        $this->getJson('/api/site-texts')
            ->assertJsonPath('data.الرئيسية.ar', 'البداية')
            ->assertJsonPath('data.تواصل معنا.ar', null)
            ->assertJsonPath('data.تواصل معنا.en', 'Talk to us');

        $this->putJson('/api/site-texts', ['texts' => [
            ['key' => 'الرئيسية', 'ar' => ' ', 'en' => null],
        ]])->assertOk();

        $this->getJson('/api/site-texts')->assertJsonMissingPath('data.الرئيسية');
    }

    public function test_only_admins_can_change_texts(): void
    {
        $this->putJson('/api/site-texts', ['texts' => [['key' => 'الرئيسية', 'ar' => 'x']]])
            ->assertStatus(401);

        Sanctum::actingAs($this->makeAdmin());
        $this->putJson('/api/site-texts', ['texts' => 'not-a-list'])->assertStatus(422);
    }
}
