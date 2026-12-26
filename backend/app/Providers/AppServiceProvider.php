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
        SubmissionNotifier::register();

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
