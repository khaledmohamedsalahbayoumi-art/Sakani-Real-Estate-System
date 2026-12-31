<?php

namespace Tests\Feature;

use App\Models\Reservation;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\MakesSakaniData;
use Tests\TestCase;

class PropertyFeaturesTest extends TestCase
{
    use MakesSakaniData, RefreshDatabase;

    public function test_admin_can_save_map_coordinates_and_bad_ones_are_rejected(): void
    {
        $admin = $this->makeAdmin();
        $property = $this->makeProperty();

        $this->actingAs($admin, 'sanctum')
            ->putJson("/api/properties/{$property->id}", ['latitude' => 31.4165, 'longitude' => 31.8133])
            ->assertOk();
        $this->assertEqualsWithDelta(31.4165, (float) $property->fresh()->latitude, 0.0001);

        $this->actingAs($admin, 'sanctum')
            ->putJson("/api/properties/{$property->id}", ['latitude' => 123])
            ->assertStatus(422)
            ->assertJsonValidationErrors('latitude');
    }

    public function test_views_are_counted_and_reported_to_admins(): void
    {
        $admin = $this->makeAdmin();
        $property = $this->makeProperty(['title' => 'الأكتر مشاهدة']);

        $this->postJson("/api/properties/{$property->id}/view")->assertOk();
        $this->postJson("/api/properties/{$property->id}/view")->assertOk();

        $this->actingAs($admin, 'sanctum')->getJson('/api/statistics')
            ->assertOk()
            ->assertJsonPath('top_viewed.0.title', 'الأكتر مشاهدة')
            ->assertJsonPath('top_viewed.0.views', 2)
            ->assertJsonCount(3, 'requests_by_source');
    }

    public function test_statistics_name_every_reservation_status_in_arabic(): void
    {
        $property = $this->makeProperty();
        foreach (['pending', 'contacted'] as $status) {
            Reservation::create([
                'property_id' => $property->id, 'name' => 'عميل', 'phone' => '01000000000', 'status' => $status,
            ]);
        }

        $names = $this->actingAs($this->makeAdmin(), 'sanctum')->getJson('/api/statistics')
            ->assertOk()->json('reservation_status.*.name');

        $this->assertEqualsCanonicalizing(['قيد الانتظار', 'تم التواصل'], $names);
    }

    public function test_sitemap_lists_only_properties_on_the_market(): void
    {
        $available = $this->makeProperty();
        $sold = $this->makeProperty(['status' => 'sold']);

        $this->get('/sitemap.xml')
            ->assertOk()
            ->assertHeader('Content-Type', 'application/xml; charset=UTF-8')
            ->assertSee("/property/{$available->id}</loc>", false)
            ->assertDontSee("/property/{$sold->id}</loc>", false);
    }

    public function test_api_responses_carry_security_headers(): void
    {
        $this->getJson('/api/properties')
            ->assertOk()
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'DENY');
    }
}
