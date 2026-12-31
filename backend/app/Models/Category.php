<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    protected $fillable = ['name', 'name_en', 'slug', 'icon'];

    /** Slugs and names that mean the same purpose; "buy" and "sell" are the same listings. */
    public static function namesFor(string $listing): array
    {
        return match ($listing) {
            'buy', 'sell' => ['buy', 'sell', 'شراء', 'بيع'],
            'rent' => ['rent', 'إيجار'],
            default => [$listing],
        };
    }

    public function scopeForListing($query, string $listing)
    {
        $names = self::namesFor($listing);

        return $query->where(fn ($q) => $q->whereIn('slug', $names)->orWhereIn('name', $names));
    }

    public function properties()
    {
        return $this->hasMany(Property::class);
    }
}