<?php

namespace App\Support;

use App\Mail\NewSubmissionMail;
use App\Models\ContactMessage;
use App\Models\NeedRequest;
use App\Models\PropertySubmission;
use App\Models\Reservation;
use App\Models\Setting;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

/**
 * Emails the site owner when a visitor submits one of the public forms.
 * Recipient: ADMIN_NOTIFY_EMAIL, else the e-mail saved in site settings.
 * A mail failure is logged and never breaks the visitor's request.
 */
class SubmissionNotifier
{
    public static function register(): void
    {
        Reservation::created(fn (Reservation $r) => self::send(
            'طلب حجز جديد',
            [
                'العقار' => optional($r->property)->title,
                'الاسم' => $r->name,
                'الموبايل' => $r->phone,
                'ميعاد المعاينة' => $r->viewing_at?->format('Y-m-d H:i'),
                'الرسالة' => $r->message,
            ],
            '/dashboard/reservations',
        ));

        NeedRequest::created(fn (NeedRequest $n) => self::send(
            'طلب "محتاج إيه" جديد',
            [
                'النوع' => $n->listing_type === 'rent' ? 'إيجار' : 'شراء',
                'الاسم' => $n->name,
                'الموبايل' => $n->phone,
                'نوع العقار' => $n->property_type,
                'المكان' => $n->location,
                'الميزانية' => $n->budget,
                'المساحة' => $n->area,
                'الغرف' => $n->rooms,
                'مدة الإيجار' => $n->rent_duration,
                'ملاحظات' => $n->notes,
            ],
            '/dashboard/need-requests',
        ));

        PropertySubmission::created(fn (PropertySubmission $s) => self::send(
            'عقار معروض من مالكه',
            [
                'النوع' => $s->listing_type === 'rent' ? 'إيجار' : 'بيع',
                'الاسم' => $s->name,
                'الموبايل' => $s->phone,
                'نوع العقار' => $s->propertyType?->name,
                'المكان' => $s->location?->name,
                'السعر' => $s->price,
                'الوصف' => $s->description,
            ],
            '/dashboard/property-submissions',
        ));

        ContactMessage::created(fn (ContactMessage $c) => self::send(
            'رسالة تواصل جديدة',
            [
                'الاسم' => $c->name,
                'الموبايل' => $c->phone,
                'الإيميل' => $c->email,
                'الموضوع' => $c->subject,
                'الرسالة' => $c->message,
            ],
            '/dashboard/contact-messages',
        ));
    }

    /** @param array<string, mixed> $fields */
    private static function send(string $heading, array $fields, string $adminPath): void
    {
        try {
            $to = config('mail.admin_notify') ?: Setting::query()->value('email');
            if (! $to || ! filter_var($to, FILTER_VALIDATE_EMAIL)) {
                return;
            }

            $base = rtrim((string) config('app.admin_url'), '/');
            Mail::to($to)->send(new NewSubmissionMail($heading, $fields, $base ? $base.$adminPath : null));
        } catch (Throwable $e) {
            Log::warning('Submission notification failed', ['heading' => $heading, 'error' => $e->getMessage()]);
        }
    }
}
