<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\ContactMessage;
use App\Models\PropertyImage;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\Concerns\MakesSakaniData;
use Tests\TestCase;

class InputHardeningTest extends TestCase
{
    use MakesSakaniData, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Sanctum::actingAs($this->makeAdmin());
    }

    private function configureCloudinary(): void
    {
        config(['cloudinary.cloud_name' => 'demo', 'cloudinary.api_key' => 'key', 'cloudinary.api_secret' => 'secret']);
    }

    public function test_cloudinary_signs_only_the_known_upload_folders(): void
    {
        $this->configureCloudinary();

        // The second value would smuggle an extra signed parameter into the request.
        foreach (['somewhere/else', 'sakani/properties/images&overwrite=true', null] as $folder) {
            $this->postJson('/api/cloudinary/signature', ['folder' => $folder])
                ->assertStatus(422)->assertJsonValidationErrors('folder');
        }

        foreach (['sakani/properties/images', 'sakani/properties/videos'] as $folder) {
            $data = $this->postJson('/api/cloudinary/signature', ['folder' => $folder])->assertOk()->json();
            $this->assertSame(sha1("folder={$folder}&timestamp={$data['timestamp']}secret"), $data['signature']);
        }
    }

    public function test_cloudinary_signature_is_unavailable_without_credentials(): void
    {
        config(['cloudinary.cloud_name' => null, 'cloudinary.api_key' => null, 'cloudinary.api_secret' => null]);

        $this->postJson('/api/cloudinary/signature', ['folder' => 'sakani/properties/images'])->assertStatus(503);
    }

    public function test_media_links_must_be_https(): void
    {
        $property = $this->makeProperty();
        $image = PropertyImage::create([
            'property_id' => $property->id, 'image_url' => 'https://example.test/a.jpg', 'image_public_id' => 'a',
        ]);

        foreach (['javascript:alert(1)', 'http://example.test/a.jpg'] as $url) {
            $this->postJson('/api/property-images', ['property_id' => $property->id, 'image_url' => $url])
                ->assertStatus(422)->assertJsonValidationErrors('image_url');
            $this->putJson("/api/property-images/{$image->id}", ['image_url' => $url])
                ->assertStatus(422)->assertJsonValidationErrors('image_url');
            $this->putJson("/api/properties/{$property->id}", ['video_url' => $url])
                ->assertStatus(422)->assertJsonValidationErrors('video_url');
        }

        $this->postJson('/api/property-images', ['property_id' => $property->id])
            ->assertStatus(422)->assertJsonValidationErrors('image_url');
        $this->postJson('/api/property-images', [
            'property_id' => $property->id, 'image_url' => 'https://example.test/b.jpg',
        ])->assertCreated();
    }

    public function test_unknown_amenities_are_rejected(): void
    {
        $property = $this->makeProperty();

        $this->putJson("/api/properties/{$property->id}", ['amenities' => [999]])
            ->assertStatus(422)->assertJsonValidationErrors('amenities.0');
        $this->putJson("/api/properties/{$property->id}", ['title' => 'جديد', 'amenities' => []])->assertOk();
    }

    public function test_only_the_status_of_a_contact_message_can_change(): void
    {
        $message = ContactMessage::create([
            'name' => 'سارة', 'phone' => '01000000000', 'message' => 'الأصل', 'status' => 'new',
        ]);

        $this->putJson("/api/contact-messages/{$message->id}", ['status' => 'hacked'])->assertStatus(422);
        $this->putJson("/api/contact-messages/{$message->id}", ['status' => 'replied', 'message' => 'مزور'])->assertOk();

        $this->assertDatabaseHas('contact_messages', ['id' => $message->id, 'status' => 'replied', 'message' => 'الأصل']);
    }

    public function test_location_and_type_in_use_cannot_be_deleted(): void
    {
        $property = $this->makeProperty();

        $this->deleteJson("/api/locations/{$property->location_id}")->assertStatus(422);
        $this->deleteJson("/api/property-types/{$property->property_type_id}")->assertStatus(422);
        $this->assertDatabaseHas('properties', ['id' => $property->id]);

        $property->delete();
        $this->deleteJson("/api/locations/{$property->location_id}")->assertOk();
        $this->deleteJson("/api/property-types/{$property->property_type_id}")->assertOk();
    }

    public function test_category_whose_types_are_used_elsewhere_cannot_be_deleted(): void
    {
        $property = $this->makeProperty();
        $empty = Category::forceCreate(['name' => 'فاضي', 'slug' => 'empty']);
        $property->propertyType->update(['category_id' => $empty->id]);

        $this->deleteJson("/api/categories/{$empty->id}")->assertStatus(422);
        $this->assertDatabaseHas('properties', ['id' => $property->id]);
    }

    public function test_signed_in_responses_are_never_cached(): void
    {
        $header = $this->withToken('any')->getJson('/api/reservations')->headers->get('Cache-Control');

        $this->assertStringContainsString('no-store', $header);
    }
}
