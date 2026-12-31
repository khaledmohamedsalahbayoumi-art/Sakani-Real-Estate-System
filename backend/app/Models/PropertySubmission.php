<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

/**
 * A property its owner offered through the store. Nothing here is public: the
 * photos stay on the private disk until staff publish the property.
 */
class PropertySubmission extends Model
{
    public const DISK = 'local';
    public const FOLDER = 'property-submissions';

    public const PENDING = 'pending';
    public const APPROVED = 'approved';
    public const REJECTED = 'rejected';

    protected $fillable = [
        'name',
        'phone',
        'listing_type',
        'property_type_id',
        'location_id',
        'description',
        'price',
        'area',
        'rooms',
        'bathrooms',
        'floor',
        'finishing',
        'furnishing',
        'images',
        'status',
        'property_id',
    ];

    protected $casts = ['images' => 'array'];

    /** Server paths are of no use to the dashboard; it asks for photos by number. */
    protected $hidden = ['images'];

    protected $appends = ['images_count'];

    protected static function booted(): void
    {
        static::deleted(fn (self $submission) => $submission->deleteFiles());
    }

    public function getImagesCountAttribute(): int
    {
        return count($this->images ?? []);
    }

    public function propertyType()
    {
        return $this->belongsTo(PropertyType::class);
    }

    public function location()
    {
        return $this->belongsTo(Location::class);
    }

    public function deleteFiles(): void
    {
        Storage::disk(self::DISK)->delete($this->images ?? []);
    }
}
