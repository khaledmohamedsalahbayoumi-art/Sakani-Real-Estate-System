<?php

namespace Tests\Feature;

use App\Mail\NewSubmissionMail;
use App\Models\Setting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\Concerns\MakesSakaniData;
use Tests\TestCase;

class PublicFormsTest extends TestCase
{
    use MakesSakaniData, RefreshDatabase;

    public function test_reservation_is_saved_and_owner_is_emailed(): void
    {
        Mail::fake();
        Setting::forceCreate(['site_name' => 'سكني', 'email' => 'owner@example.test']);
        $property = $this->makeProperty();

        $this->postJson('/api/reservations', [
            'property_id' => $property->id,
            'name' => 'أحمد',
            'phone' => '01000000000',
            'message' => 'عايز أعاين',
        ])->assertSuccessful();

        $this->assertDatabaseHas('reservations', ['property_id' => $property->id, 'status' => 'pending']);
        Mail::assertSent(NewSubmissionMail::class, fn (NewSubmissionMail $m) => $m->hasTo('owner@example.test')
            && $m->fields['الاسم'] === 'أحمد');
    }

    public function test_no_email_and_no_error_when_no_recipient_is_configured(): void
    {
        Mail::fake();

        $this->postJson('/api/contact-messages', [
            'name' => 'سارة', 'phone' => '01000000000', 'message' => 'سؤال',
        ])->assertSuccessful();

        Mail::assertNothingSent();
    }

    public function test_overlong_message_is_rejected(): void
    {
        $this->postJson('/api/contact-messages', [
            'name' => 'سارة', 'phone' => '01000000000', 'message' => str_repeat('x', 5001),
        ])->assertStatus(422)->assertJsonValidationErrors('message');
    }

    public function test_public_forms_are_rate_limited(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/need-requests', [])->assertStatus(422);
        }

        $this->postJson('/api/need-requests', [])->assertStatus(429);
    }
}
