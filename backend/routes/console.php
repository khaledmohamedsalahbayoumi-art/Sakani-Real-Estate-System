<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Remove expired Sanctum tokens once a day (needs `php artisan schedule:work` or a cron).
Schedule::command('sanctum:prune-expired --hours=24')->daily();
