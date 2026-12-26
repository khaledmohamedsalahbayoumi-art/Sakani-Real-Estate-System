<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $fillable = [
        'site_name',
        'site_name_en',
        'address_en',
        'about_en',
        'phone',
        'email',
        'address',
        'facebook',
        'instagram',
        'whatsapp',
        'about'
    ];
}