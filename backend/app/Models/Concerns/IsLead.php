<?php

namespace App\Models\Concerns;

use App\Models\LeadNote;
use App\Models\User;
use App\Support\LeadStage;

/** A customer's request that staff follow up: stage, responsible person, notes. */
trait IsLead
{
    public static function bootIsLead(): void
    {
        static::deleting(fn (self $lead) => $lead->staffNotes()->delete());
    }

    public function initializeIsLead(): void
    {
        $this->mergeFillable(['status', 'assigned_to', 'follow_up_at']);
        $this->mergeCasts(['follow_up_at' => 'date:Y-m-d', 'assigned_to' => 'integer']);
    }

    public function assignee()
    {
        return $this->belongsTo(User::class, 'assigned_to')->select(['id', 'username', 'position']);
    }

    /** Not called "notes": need requests have a column with that name. */
    public function staffNotes()
    {
        return $this->morphMany(LeadNote::class, 'lead');
    }

    public function scopeOpen($query)
    {
        return $query->whereNotIn('status', LeadStage::FINISHED);
    }
}
