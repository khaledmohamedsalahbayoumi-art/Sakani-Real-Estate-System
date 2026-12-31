<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** What a member of staff wrote about a customer's request. */
class LeadNote extends Model
{
    protected $fillable = ['user_id', 'author', 'body'];

    protected $hidden = ['lead_type', 'lead_id', 'updated_at'];

    public function lead()
    {
        return $this->morphTo();
    }
}
