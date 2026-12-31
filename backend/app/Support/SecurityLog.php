<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Support\Facades\Log;

/**
 * Trail of sign-ins and account changes (storage/logs/security-*.log).
 * Never pass passwords, tokens or raw typed usernames: people sometimes type
 * their password in the username field.
 */
class SecurityLog
{
    public const CHANNEL = 'security';

    /** @param array<string, mixed> $context */
    public static function record(string $event, ?User $target = null, array $context = []): void
    {
        $request = request();

        Log::channel(self::CHANNEL)->info($event, $context + [
            'actor_id' => $request->user('sanctum')?->id,
            'target_id' => $target?->id,
            'ip' => $request->ip(),
        ]);
    }
}
