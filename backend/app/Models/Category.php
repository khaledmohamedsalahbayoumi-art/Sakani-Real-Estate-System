<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    protected $fillable = ['name', 'name_en', 'slug', 'icon'];

    public function properties()
    {
        return $this->hasMany(Property::class);
    }
}