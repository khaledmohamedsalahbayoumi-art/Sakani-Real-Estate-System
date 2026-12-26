<?php

/*
| Only the public site and the admin dashboard may call the API from a browser.
| Set CORS_ALLOWED_ORIGINS (comma separated) to override, e.g. when the site
| moves to its real domain. Locally the 127.0.0.1 twins of both dev servers
| are allowed too, since Vite can be opened either way.
*/

$origins = array_filter(array_map('trim', explode(',', (string) env(
    'CORS_ALLOWED_ORIGINS',
    env('FRONTEND_URL', 'http://localhost:5173') . ',' . env('ADMIN_URL', 'http://localhost:5174'),
))));

if (env('APP_ENV') === 'local') {
    $origins = array_merge($origins, [
        'http://localhost:5173', 'http://127.0.0.1:5173',
        'http://localhost:5174', 'http://127.0.0.1:5174',
    ]);
}

return [
    'paths' => ['api/*', 'sanctum/csrf-cookie'],
    'allowed_methods' => ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    'allowed_origins' => array_values(array_unique($origins)),
    'allowed_origins_patterns' => [],
    'allowed_headers' => ['Accept', 'Authorization', 'Content-Type', 'X-Requested-With', 'Accept-Language'],
    'exposed_headers' => [],
    'max_age' => 3600,
    'supports_credentials' => false,
];
