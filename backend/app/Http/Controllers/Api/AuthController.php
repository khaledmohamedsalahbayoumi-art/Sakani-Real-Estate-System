<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\SecurityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    /** Failed attempts allowed per username+IP, and per IP across all usernames. */
    private const MAX_ATTEMPTS_PER_ACCOUNT = 5;
    private const MAX_ATTEMPTS_PER_IP = 20;
    /** Failures are remembered this long; reaching a limit locks for LOCK_SECONDS. */
    private const COUNT_WINDOW_SECONDS = 15 * 60;
    private const LOCK_SECONDS = 3 * 60;

    public function login(Request $request)
    {
        $request->validate([
            'username' => 'required|string|max:255',
            'password' => 'required|string|max:255',
        ]);

        $keys = $this->throttleKeys($request);

        if ($locked = $this->lockedResponse($keys, 429) ?? $this->reserveAttempt($keys)) {
            SecurityLog::record('login.locked');

            return $locked;
        }

        $user = User::where('username', $request->username)->first();

        if (!$this->passwordMatches($user, $request->password)) {
            SecurityLog::record('login.failed', $user);
            $this->startLockAtLimit($keys);

            return response()->json([
                'message' => 'اسم المستخدم أو كلمة المرور غير صحيحة'
            ], 401);
        }

        RateLimiter::clear($keys['account']);
        RateLimiter::decrement($keys['ip'], self::COUNT_WINDOW_SECONDS);

        $token = $user->createToken('admin-token')->plainTextToken;
        SecurityLog::record('login.success', $user);

        return response()->json([
            'message' => 'تم تسجيل الدخول بنجاح',
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'username' => $user->username,
                'role' => $user->role,
                'position' => $user->position,
                'permissions' => $user->permissions,
            ]
        ]);
    }

    /**
     * Counts the attempt before the slow password check, so a burst of parallel
     * guesses cannot all slip in under the limit. A successful login undoes it.
     */
    private function reserveAttempt(array $keys)
    {
        $accountAttempts = RateLimiter::hit($keys['account'], self::COUNT_WINDOW_SECONDS);
        $ipAttempts = RateLimiter::hit($keys['ip'], self::COUNT_WINDOW_SECONDS);

        return $accountAttempts > self::MAX_ATTEMPTS_PER_ACCOUNT || $ipAttempts > self::MAX_ATTEMPTS_PER_IP
            ? $this->lockedResponse($keys, 429)
            : null;
    }

    /**
     * Restarts the timer when a limit is reached, so the lock lasts a full
     * LOCK_SECONDS from the last failure instead of counting from the first.
     */
    private function startLockAtLimit(array $keys): void
    {
        $limits = ['account' => self::MAX_ATTEMPTS_PER_ACCOUNT, 'ip' => self::MAX_ATTEMPTS_PER_IP];

        foreach ($limits as $name => $max) {
            if (RateLimiter::attempts($keys[$name]) >= $max) {
                // Overwrite the limiter's two entries in place: clearing them first
                // would let a parallel request slip in with an empty counter.
                $until = now()->addSeconds(self::LOCK_SECONDS);
                Cache::put($keys[$name] . ':timer', $until->getTimestamp(), $until);
                Cache::put($keys[$name], $max, $until);
            }
        }
    }

    /**
     * Hashes even when the user does not exist, so the response time does not
     * reveal which usernames are real.
     */
    private function passwordMatches(?User $user, string $password): bool
    {
        if (!$user) {
            Hash::make($password);

            return false;
        }

        return Hash::check($password, $user->password);
    }

    public function loginStatus(Request $request)
    {
        $request->validate(['username' => 'nullable|string|max:255']);

        if ($locked = $this->lockedResponse($this->throttleKeys($request), 200)) {
            return $locked;
        }

        return response()->json(['locked' => false]);
    }

    /**
     * Two counters: one for this username from this IP (stops guessing one
     * account), one for the IP alone (stops spraying many usernames).
     */
    private function throttleKeys(Request $request): array
    {
        $username = Str::lower(trim((string) $request->input('username', '')));

        return [
            'account' => 'login:' . sha1($username . '|' . $request->ip()),
            'ip' => 'login-ip:' . $request->ip(),
        ];
    }

    private function lockedResponse(array $keys, int $status)
    {
        $limits = ['account' => self::MAX_ATTEMPTS_PER_ACCOUNT, 'ip' => self::MAX_ATTEMPTS_PER_IP];
        $seconds = 0;

        foreach ($limits as $name => $max) {
            if (RateLimiter::tooManyAttempts($keys[$name], $max)) {
                $seconds = max($seconds, RateLimiter::availableIn($keys[$name]));
            }
        }

        if ($seconds === 0) {
            return null;
        }

        $timeText = $seconds <= 60 ? "{$seconds} ثانية" : ceil($seconds / 60) . " دقيقة";

        return response()->json([
            'locked' => true,
            'seconds' => $seconds,
            'message' => "تم تجاوز عدد المحاولات. حاول مرة أخرى بعد {$timeText}.",
        ], $status);
    }

    public function logout(Request $request)
{
    $request->user()->currentAccessToken()->delete();

    return response()->json([
        'message' => 'تم تسجيل الخروج بنجاح'
    ]);
}
public function updateCredentials(Request $request)
{
    $validated = $request->validate([
        'current_password' => 'required|string|current_password:sanctum',
        'username' => 'required|string|max:255|unique:users,username,' . $request->user()->id,
        'password' => 'nullable|string|min:' . User::MIN_PASSWORD_LENGTH . '|max:255|confirmed',
    ], self::CURRENT_PASSWORD_MESSAGES + [
        'password.min' => 'يجب ألا تقل كلمة المرور عن 6 أحرف',
        'password.confirmed' => 'كلمتا المرور غير متطابقتين.',
    ]);

    $user = $request->user();

    $passwordChanged = !empty($validated['password']);

    $user->update(['username' => $validated['username']]
        + ($passwordChanged ? ['password' => Hash::make($validated['password'])] : []));

    if ($passwordChanged) {
        // Sign out every other session that used the old password.
        $user->tokens()->where('id', '!=', $user->currentAccessToken()->id)->delete();
    }

    SecurityLog::record('credentials.changed', $user, ['password_changed' => $passwordChanged]);

    return response()->json([
        'message' => 'تم تحديث بيانات تسجيل الدخول بنجاح.',
    ]);
}
}