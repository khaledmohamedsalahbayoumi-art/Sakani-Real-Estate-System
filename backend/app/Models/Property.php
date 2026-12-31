<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Category;
use App\Models\Location;
use App\Models\PropertyImage;
use App\Models\Amenity;
use App\Models\PropertyType;

class Property extends Model
{
    protected $fillable = [
        'title',
        'title_en',
        'latitude',
        'longitude',
        'description',
        'description_en',
        'price',
        'category_id',
        'property_type_id',
        'location_id',
        'rent_duration',
        'area',
        'rooms',
        'bathrooms',
        'floor',
        'balconies',
        'finishing',
        'furnishing',
        'video_url',
        'video_public_id',
        'status',
        'featured',
    ];

    protected $appends = ['code'];

    /** Codes start at SK-101, so the first ones do not look unused. */
    private const CODE_PREFIX = 'SK-';
    private const CODE_OFFSET = 100;

    protected static function booted(): void
    {
        // The database would drop these by itself, but leave their notes behind.
        static::deleting(fn (self $property) => $property->reservations()->get()->each->delete());
    }

    /** Short name for the phone: "SK-105". */
    public function getCodeAttribute(): ?string
    {
        return $this->id ? self::CODE_PREFIX.($this->id + self::CODE_OFFSET) : null;
    }

    /** Property id behind a typed code ("SK-105", "sk105"), or null when it is not one. */
    public static function idFromCode(string $text): ?int
    {
        return preg_match('/^\s*sk[\s-]*(\d{1,9})\s*$/i', $text, $found) ? (int) $found[1] - self::CODE_OFFSET : null;
    }

    public function reservations()
    {
        return $this->hasMany(Reservation::class);
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function propertyType()
    {
        return $this->belongsTo(PropertyType::class);
    }

    public function location()
    {
        return $this->belongsTo(Location::class);
    }

    public function images()
    {
        return $this->hasMany(PropertyImage::class)->orderBy('sort_order')->orderBy('id');
    }

    public function amenities()
    {
        return $this->belongsToMany(Amenity::class, 'property_amenities');
    }

    /** Sort options exposed to the public API. */
    public const SORTS = [
        'newest' => ['created_at', 'desc'],
        'price_asc' => ['price', 'asc'],
        'price_desc' => ['price', 'desc'],
        'area_desc' => ['area', 'desc'],
        'most_viewed' => ['views', 'desc'],
    ];

    /**
     * Category by id, slug or Arabic name. "buy" and "sell" are the same
     * listings (a property for sale is one a visitor can buy).
     */
    public function scopeInCategory($query, $category)
    {
        if (is_numeric($category)) {
            return $query->where('category_id', $category);
        }

        return $query->whereHas('category', fn ($sub) => $sub->forListing($category));
    }

    /** Apply the validated search filters from the listing pages. */
    public function scopeFilter($query, array $filters)
    {
        $exact = ['location_id', 'property_type_id', 'finishing', 'furnishing', 'status'];
        $minimums = ['min_price' => 'price', 'min_area' => 'area', 'rooms' => 'rooms', 'bathrooms' => 'bathrooms'];
        $maximums = ['max_price' => 'price', 'max_area' => 'area'];

        $query->when($filters['category'] ?? null, fn ($q, $c) => $q->inCategory($c));

        foreach ($exact as $column) {
            $query->when($filters[$column] ?? null, fn ($q, $v) => $q->where($column, $v));
        }
        foreach ($minimums as $key => $column) {
            $query->when($filters[$key] ?? null, fn ($q, $v) => $q->where($column, '>=', $v));
        }
        foreach ($maximums as $key => $column) {
            $query->when($filters[$key] ?? null, fn ($q, $v) => $q->where($column, '<=', $v));
        }

        $query->when($filters['featured'] ?? null, fn ($q) => $q->where('featured', true));
        $query->when($filters['exclude'] ?? null, fn ($q, $id) => $q->whereKeyNot($id));
        $query->when($filters['q'] ?? null, function ($q, $term) {
            $id = self::idFromCode($term);
            if ($id !== null) {
                return $q->whereKey($id);
            }

            $like = '%' . str_replace(['%', '_'], ['\%', '\_'], $term) . '%';
            $q->where(fn ($w) => $w->where('title', 'like', $like)->orWhere('description', 'like', $like));
        });

        [$column, $direction] = self::SORTS[$filters['sort'] ?? 'newest'];

        return $query->orderBy($column, $direction)->orderByDesc('id');
    }
}