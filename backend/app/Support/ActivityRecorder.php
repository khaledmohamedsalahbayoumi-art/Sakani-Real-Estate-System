<?php

namespace App\Support;

use App\Models\ActivityLog;
use App\Models\Amenity;
use App\Models\Category;
use App\Models\ContactMessage;
use App\Models\LeadNote;
use App\Models\Location;
use App\Models\NeedRequest;
use App\Models\Property;
use App\Models\PropertyImage;
use App\Models\PropertySubmission;
use App\Models\PropertyType;
use App\Models\Reservation;
use App\Models\Setting;
use App\Models\SiteText;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

/**
 * Records who added, changed or deleted what. Only changes made by a signed-in
 * account count, so visitors' forms are not logged. Keeps the names of the
 * changed fields, never their values: they can hold phones or passwords.
 */
class ActivityRecorder
{
    private const SUBJECTS = [
        Property::class => 'property',
        PropertyImage::class => 'property_image',
        Reservation::class => 'reservation',
        NeedRequest::class => 'need_request',
        LeadNote::class => 'lead_note',
        ContactMessage::class => 'contact_message',
        PropertySubmission::class => 'property_submission',
        Category::class => 'category',
        PropertyType::class => 'property_type',
        Location::class => 'location',
        Amenity::class => 'amenity',
        Setting::class => 'setting',
        SiteText::class => 'site_text',
        User::class => 'user',
    ];

    /** Columns that change by themselves. */
    private const IGNORED = ['updated_at', 'created_at', 'views', 'remember_token'];

    private const LABEL_LENGTH = 120;

    public static function register(): void
    {
        foreach (array_keys(self::SUBJECTS) as $model) {
            $model::created(fn (Model $subject) => self::record('created', $subject));
            $model::updated(fn (Model $subject) => self::record(
                'updated',
                $subject,
                array_values(array_diff(array_keys($subject->getChanges()), self::IGNORED)),
            ));
            $model::deleted(fn (Model $subject) => self::record('deleted', $subject));
        }
    }

    /**
     * For changes made without model events.
     *
     * @param  array<int, string>  $changes
     */
    public static function recordUpdate(Model $subject, array $changes): void
    {
        self::record('updated', $subject, $changes);
    }

    /** @param array<int, string>|null $changes names of the changed columns */
    private static function record(string $action, Model $subject, ?array $changes = null): void
    {
        $actor = request()->user('sanctum');
        if (! $actor instanceof User || $changes === []) {
            return;
        }

        ActivityLog::create([
            'user_id' => $actor->exists ? $actor->id : null,
            'username' => $actor->username,
            'action' => $action,
            'subject_type' => self::SUBJECTS[$subject::class],
            'subject_id' => $subject->getKey(),
            'label' => self::label($subject),
            'changes' => $changes,
        ]);
    }

    private static function label(Model $subject): ?string
    {
        $text = match (true) {
            $subject instanceof PropertyImage => $subject->property?->title,
            $subject instanceof LeadNote => $subject->lead?->name,
            $subject instanceof User => $subject->username,
            $subject instanceof SiteText => $subject->key,
            $subject instanceof Setting => null,
            default => $subject->title ?? $subject->name,
        };

        return $text === null ? null : Str::limit($text, self::LABEL_LENGTH);
    }
}
