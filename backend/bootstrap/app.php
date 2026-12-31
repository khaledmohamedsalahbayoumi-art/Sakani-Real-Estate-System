<?php

    use Illuminate\Foundation\Application;
    use Illuminate\Foundation\Configuration\Exceptions;
    use Illuminate\Foundation\Configuration\Middleware;
    use Illuminate\Http\Request;
    use Illuminate\Routing\Middleware\SubstituteBindings;
    use App\Http\Middleware\AdminMiddleware;
    use App\Http\Middleware\SecurityHeaders;
    use App\Http\Middleware\StaffMiddleware;

    return Application::configure(basePath: dirname(__DIR__))
        ->withRouting(
            web: __DIR__.'/../routes/web.php',
            api: __DIR__.'/../routes/api.php',
            commands: __DIR__.'/../routes/console.php',
            health: '/up',
        )
        ->withMiddleware(function (Middleware $middleware): void {

    $middleware->alias([
        'admin' => AdminMiddleware::class,
        'staff' => StaffMiddleware::class,
    ]);

    // Check access before looking up the record, so a refusal does not reveal
    // which ids exist.
    $middleware->prependToPriorityList(SubstituteBindings::class, AdminMiddleware::class);
    $middleware->prependToPriorityList(SubstituteBindings::class, StaffMiddleware::class);

    $middleware->append(SecurityHeaders::class);

    // Rate limit every API route (limiter "api" in AppServiceProvider).
    $middleware->throttleApi();

})
        ->withExceptions(function (Exceptions $exceptions): void {
            $exceptions->shouldRenderJsonWhen(
                fn (Request $request) => $request->is('api/*'),
            );
        })->create();
