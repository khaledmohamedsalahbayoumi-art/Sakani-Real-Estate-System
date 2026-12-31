<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Lets admins in, and supervisors when they hold the given permission.
 * "staff" alone accepts any dashboard account; "staff:x" also needs permission x.
 */
class StaffMiddleware
{
    public function handle(Request $request, Closure $next, ?string $permission = null): Response
    {
        $user = $request->user();

        if (!$user) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        $allowed = $permission === null ? $user->isStaff() : $user->hasPermission($permission);

        if (!$allowed) {
            return response()->json(['message' => 'ليس لديك صلاحية لهذا الإجراء'], 403);
        }

        return $next($request);
    }
}
