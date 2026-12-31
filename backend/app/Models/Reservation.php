<?php

namespace App\Models;

use App\Models\Concerns\IsLead;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

class Reservation extends Model
{
    use IsLead;

    /** Viewing times are Egyptian wall-clock times, sent and stored without a zone. */
    public const VIEWING_FORMAT = 'Y-m-d\TH:i';
    public const VIEWING_TIMEZONE = 'Africa/Cairo';
    public const VIEWING_FIRST_HOUR = 10;
    public const VIEWING_LAST_HOUR = 20;
    public const VIEWING_MAX_DAYS_AHEAD = 60;

    protected $fillable = [
        'property_id',
        'name',
        'phone',
        'message',
        'viewing_at',
    ];

    protected $casts = ['viewing_at' => 'datetime:'.self::VIEWING_FORMAT];

    /** A cast with its own format saves the text as typed; store what the database compares. */
    public function setViewingAtAttribute(?string $value): void
    {
        $this->attributes['viewing_at'] = $value === null ? null : Carbon::parse($value)->format('Y-m-d H:i:s');
    }

    public function property()
    {
        return $this->belongsTo(Property::class);
    }
}
