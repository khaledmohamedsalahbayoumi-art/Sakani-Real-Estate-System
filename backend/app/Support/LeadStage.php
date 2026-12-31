<?php

namespace App\Support;

/**
 * Where a customer's request stands, from new to closed.
 * Keep in step with admin/src/constants/leadStages.js.
 */
class LeadStage
{
    public const PENDING = 'pending';
    public const CONTACTED = 'contacted';
    public const VIEWING = 'viewing';
    public const NEGOTIATION = 'negotiation';
    public const CLOSED = 'closed';
    public const CANCELLED = 'cancelled';

    public const LABELS = [
        self::PENDING => 'طلب جديد',
        self::CONTACTED => 'تم التواصل',
        self::VIEWING => 'معاينة',
        self::NEGOTIATION => 'تفاوض',
        self::CLOSED => 'تم الاتفاق',
        self::CANCELLED => 'ملغي',
    ];

    /** Nothing left to do on these. */
    public const FINISHED = [self::CLOSED, self::CANCELLED];
}
