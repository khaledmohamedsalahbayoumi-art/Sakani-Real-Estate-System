<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** One thing a member of staff did in the dashboard. */
class ActivityLog extends Model
{
    public const UPDATED_AT = null;

    protected $fillable = ['user_id', 'username', 'action', 'subject_type', 'subject_id', 'label', 'changes'];

    protected $casts = ['changes' => 'array'];
}
