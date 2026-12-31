<?php

/*
| When the API runs behind a proxy (nginx, Cloudflare, a load balancer) every
| visitor seems to come from the proxy's IP, so one attacker could lock everyone
| out. List the proxy addresses (comma separated) to read the real visitor IP.
| Leave empty when there is no proxy: trusting everyone lets visitors fake an IP.
*/

return [
    'proxies' => env('TRUSTED_PROXIES') ?: null,
];
