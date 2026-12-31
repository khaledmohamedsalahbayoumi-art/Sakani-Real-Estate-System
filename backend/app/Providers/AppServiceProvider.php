<?php

namespace App\Providers;

use App\Support\SubmissionNotifier;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /** Public form submissions allowed per IP (reservations, requests, contact). */
    private const FORMS_PER_MINUTE = 5;
    private const FORMS_PER_HOUR = 30;

    // Every API call. Visitors browse a handful of requests per page; the admin
    // dashboard fires several at once, so signed-in users get more headroom.
    private const GUEST_API_PER_MINUTE = 120;
    private const ADMIN_API_PER_MINUTE = 600;

    /** Requests that check the signed-in admin's password (stops guessing it). */
    private const PASSWORD_CHECKS_PER_MINUTE = 10;

    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Debug pages expose file paths and config; never serve them in production,
        // even if APP_DEBUG=true slips into the server's .env.
        if ($this->app->isProduction()) {
            config(['app.debug' => false]);
        }

        SubmissionNotifier::register();

        RateLimiter::for('api', function (Request $request) {
            $user = $request->user('sanctum');

            return $user
                ? Limit::perMinute(self::ADMIN_API_PER_MINUTE)->by('user:' . $user->id)
                : Limit::perMinute(self::GUEST_API_PER_MINUTE)->by('ip:' . $request->ip());
        });

        RateLimiter::for('password-check', fn (Request $request) => Limit::perMinute(self::PASSWORD_CHECKS_PER_MINUTE)
            ->by('password-check:' . $request->user()->id)
            ->response(fn () => response()->json([
                'message' => 'محاولات كتير، حاول تاني بعد دقيقة.',
            ], 429)));

        RateLimiter::for('public-forms', function (Request $request) {
            $tooMany = fn () => response()->json([
                'message' => 'عدد الطلبات كتير، حاول تاني بعد شوية.',
            ], 429);

            return [
                Limit::perMinute(self::FORMS_PER_MINUTE)->by('min:' . $request->ip())->response($tooMany),
                Limit::perHour(self::FORMS_PER_HOUR)->by('hour:' . $request->ip())->response($tooMany),
            ];
        });
    }
}
