<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    /** Failed attempts allowed per username+IP, and per IP across all usernames. */
    private const MAX_ATTEMPTS_PER_ACCOUNT = 5;
    private const MAX_ATTEMPTS_PER_IP = 20;
    private const LOCK_SECONDS = 15 * 60;

    public function login(Request $request)
    {
        $request->validate([
            'username' => 'required|string|max:255',
            'password' => 'required|string|max:255',
        ]);

        $keys = $this->throttleKeys($request);

        if ($locked = $this->lockedResponse($keys, 429)) {
            return $locked;
        }

        $user = User::where('username', $request->username)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            foreach ($keys as $key) {
                RateLimiter::hit($key, self::LOCK_SECONDS);
            }

            return response()->json([
                'message' => 'اسم المستخدم أو كلمة المرور غير صحيحة'
            ], 401);
        }

        RateLimiter::clear($keys['account']);

        $token = $user->createToken('admin-token')->plainTextToken;

        return response()->json([
            'message' => 'تم تسجيل الدخول بنجاح',
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'username' => $user->username,
                'role' => $user->role,
            ]
        ]);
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
        'username' => 'required|string|max:255|unique:users,username,' . $request->user()->id,
        'password' => 'required|string|min:10|confirmed',
    ]);

    $user = $request->user();

    $user->update([
        'username' => $validated['username'],
        'password' => Hash::make($validated['password']),
    ]);

    // Sign out every other session that used the old credentials.
    $user->tokens()->where('id', '!=', $user->currentAccessToken()->id)->delete();

    return response()->json([
        'message' => 'تم تحديث بيانات تسجيل الدخول بنجاح.',
    ]);
}
}