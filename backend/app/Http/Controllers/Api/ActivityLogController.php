<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Illuminate\Http\Request;

class ActivityLogController extends Controller
{
    private const PER_PAGE = 30;

    public function index(Request $request)
    {
        $filters = $request->validate([
            'user_id' => 'nullable|integer',
            'subject_type' => 'nullable|string|max:40',
            'action' => 'nullable|in:created,updated,deleted',
            'page' => 'nullable|integer|min:1',
        ]);

        $query = ActivityLog::latest('id');
        foreach (['user_id', 'subject_type', 'action'] as $column) {
            $query->when($filters[$column] ?? null, fn ($q, $value) => $q->where($column, $value));
        }

        return response()->json($query->paginate(self::PER_PAGE));
    }
}
