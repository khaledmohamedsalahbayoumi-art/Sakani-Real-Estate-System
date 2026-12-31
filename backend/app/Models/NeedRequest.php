<?php

namespace App\Models;

use App\Models\Concerns\IsLead;
use Illuminate\Database\Eloquent\Model;

class NeedRequest extends Model
{
    use IsLead;

    protected $fillable = [
        'name',
        'phone',
        'listing_type',
        'property_type',
        'location',
        'budget',
        'area',
        'rooms',
        'rent_duration',
        'notes',
    ];
}
