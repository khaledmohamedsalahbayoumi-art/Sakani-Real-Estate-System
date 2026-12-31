<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Adds baseline security headers to every response from the API.
 * The API only returns JSON, so its CSP can forbid everything.
 */
class SecurityHeaders
{
    private const HSTS_MAX_AGE = 31536000; // one year

    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        $headers = [
            'X-Content-Type-Options' => 'nosniff',
            'X-Frame-Options' => 'DENY',
            'Referrer-Policy' => 'strict-origin-when-cross-origin',
            'Permissions-Policy' => 'camera=(), microphone=(), geolocation=()',
        ];

        if ($request->is('api/*')) {
            $headers['Content-Security-Policy'] = "default-src 'none'; frame-ancestors 'none'";
        }

        if ($request->isSecure()) {
            $headers['Strict-Transport-Security'] = 'max-age=' . self::HSTS_MAX_AGE . '; includeSubDomains';
        }

        // Signed-in responses hold customers' names and phones: keep them out of
        // browser and proxy caches.
        if ($request->bearerToken()) {
            $response->headers->set('Cache-Control', 'no-store, private');
        }

        foreach ($headers as $name => $value) {
            if (!$response->headers->has($name)) {
                $response->headers->set($name, $value);
            }
        }

        return $response;
    }
}
