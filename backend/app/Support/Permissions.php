<?php

namespace App\Support;

/**
 * What a supervisor (role "moderator") can be allowed to do. Admins can do
 * everything. Managing user accounts is not in the list on purpose: whoever can
 * edit accounts could give themselves every other permission.
 *
 * Keep in step with admin/src/constants/permissions.js.
 */
class Permissions
{
    public const PROPERTIES_MANAGE = 'properties.manage';
    public const PROPERTIES_DELETE = 'properties.delete';
    public const CATEGORIES_MANAGE = 'categories.manage';
    public const LOCATIONS_MANAGE = 'locations.manage';
    public const RESERVATIONS_MANAGE = 'reservations.manage';
    public const RESERVATIONS_DELETE = 'reservations.delete';
    public const NEEDS_MANAGE = 'need_requests.manage';
    public const NEEDS_DELETE = 'need_requests.delete';
    public const MESSAGES_MANAGE = 'contact_messages.manage';
    public const MESSAGES_DELETE = 'contact_messages.delete';
    public const SUBMISSIONS_MANAGE = 'property_submissions.manage';
    public const SUBMISSIONS_DELETE = 'property_submissions.delete';
    public const STATISTICS_VIEW = 'statistics.view';
    public const SITE_TEXTS_MANAGE = 'site_texts.manage';
    public const SETTINGS_MANAGE = 'settings.manage';

    public const ALL = [
        self::PROPERTIES_MANAGE,
        self::PROPERTIES_DELETE,
        self::CATEGORIES_MANAGE,
        self::LOCATIONS_MANAGE,
        self::RESERVATIONS_MANAGE,
        self::RESERVATIONS_DELETE,
        self::NEEDS_MANAGE,
        self::NEEDS_DELETE,
        self::MESSAGES_MANAGE,
        self::MESSAGES_DELETE,
        self::SUBMISSIONS_MANAGE,
        self::SUBMISSIONS_DELETE,
        self::STATISTICS_VIEW,
        self::SITE_TEXTS_MANAGE,
        self::SETTINGS_MANAGE,
    ];

    /** Deleting needs the page it is done from, so it brings that permission along. */
    private const REQUIRES = [
        self::PROPERTIES_DELETE => self::PROPERTIES_MANAGE,
        self::RESERVATIONS_DELETE => self::RESERVATIONS_MANAGE,
        self::NEEDS_DELETE => self::NEEDS_MANAGE,
        self::MESSAGES_DELETE => self::MESSAGES_MANAGE,
        self::SUBMISSIONS_DELETE => self::SUBMISSIONS_MANAGE,
    ];

    /**
     * @param  array<int, string>  $permissions
     * @return array<int, string> known permissions only, in a fixed order, with what they require
     */
    public static function normalize(array $permissions): array
    {
        $required = array_intersect_key(self::REQUIRES, array_flip($permissions));

        return array_values(array_intersect(self::ALL, array_merge($permissions, $required)));
    }
}
