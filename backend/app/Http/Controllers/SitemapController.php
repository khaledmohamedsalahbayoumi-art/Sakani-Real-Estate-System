<?php

namespace App\Http\Controllers;

use App\Models\Property;
use Illuminate\Http\Response;

/**
 * sitemap.xml for search engines: the public pages plus every property that
 * is still on the market. URLs point at the public site (FRONTEND_URL).
 */
class SitemapController extends Controller
{
    private const STATIC_PAGES = ['/', '/rent', '/buy', '/sell', '/need', '/list-property', '/contact'];

    public function __invoke(): Response
    {
        $base = rtrim((string) config('app.frontend_url'), '/');

        $urls = array_map(fn (string $path) => ['loc' => $base.$path, 'lastmod' => null], self::STATIC_PAGES);

        Property::query()
            ->where('status', 'available')
            ->orderByDesc('updated_at')
            ->limit(45000) // sitemap protocol caps one file at 50,000 URLs
            ->get(['id', 'updated_at'])
            ->each(function (Property $p) use (&$urls, $base) {
                $urls[] = ['loc' => $base.'/property/'.$p->id, 'lastmod' => optional($p->updated_at)->toDateString()];
            });

        $xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n"
            .'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'."\n";
        foreach ($urls as $u) {
            $xml .= '  <url><loc>'.htmlspecialchars($u['loc'], ENT_XML1).'</loc>'
                .($u['lastmod'] ? '<lastmod>'.$u['lastmod'].'</lastmod>' : '')
                ."</url>\n";
        }
        $xml .= "</urlset>\n";

        return response($xml, 200, ['Content-Type' => 'application/xml; charset=UTF-8'])
            ->setPublic()->setMaxAge(3600);
    }
}
