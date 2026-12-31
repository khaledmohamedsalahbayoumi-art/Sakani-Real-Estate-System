<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\ContactMessage;
use App\Models\NeedRequest;
use App\Models\Location;
use App\Models\Property;
use App\Models\PropertySubmission;
use App\Models\Reservation;
use App\Support\LeadStage;
use App\Support\Permissions;
use Illuminate\Http\Request;

class StatisticsController extends Controller
{
    public function index(Request $request)
    {
        $seesReservations = $request->user()->hasPermission(Permissions::RESERVATIONS_MANAGE);

        $cards = [
            'properties'   => Property::count(),
            'reservations' => Reservation::count(),
            'locations'    => Location::count(),
            'categories'   => Category::count(),
            'available'    => Property::where('status', 'available')->count(),
            'sold'         => Property::where('status', 'sold')->count(),
            'rented'       => Property::where('status', 'rented')->count(),
        ];

        // توزيع العقارات حسب القسم (ديناميكي حسب الأقسام الموجودة فعلياً)
        $propertyDistribution = Property::selectRaw('category_id, COUNT(*) as total')
            ->groupBy('category_id')
            ->with('category:id,name')
            ->get()
            ->map(function ($row) {
                return [
                    'name'  => $row->category->name ?? 'غير محدد',
                    'value' => $row->total,
                ];
            });

        // حالة طلبات الحجز
        $reservationStatus = Reservation::selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->get()
            ->map(function ($row) {
                return [
                    'name'  => LeadStage::LABELS[$row->status] ?? $row->status,
                    'value' => $row->total,
                ];
            });

        // آخر نشاط بالموقع (عقارات + حجوزات + أماكن + أقسام)
        $activity = collect();

        Property::latest()->take(5)->get()->each(function ($p) use ($activity) {
            $activity->push([
                'type'        => 'property',
                'title'       => 'تم إضافة عقار جديد',
                'description' => $p->title,
                'time'        => $p->created_at,
            ]);
        });

        Reservation::latest()->take(5)->get()->each(function ($r) use ($activity, $seesReservations) {
            $activity->push([
                'type'        => 'reservation',
                'title'       => 'تم استلام طلب حجز جديد',
                'description' => $seesReservations ? $r->name : '',
                'time'        => $r->created_at,
            ]);
        });

        Location::latest()->take(5)->get()->each(function ($l) use ($activity) {
            $activity->push([
                'type'        => 'location',
                'title'       => 'تم إضافة مكان جديد',
                'description' => $l->name,
                'time'        => $l->created_at,
            ]);
        });

        Category::latest()->take(5)->get()->each(function ($c) use ($activity) {
            $activity->push([
                'type'        => 'category',
                'title'       => 'تم إنشاء قسم جديد',
                'description' => $c->name,
                'time'        => $c->created_at,
            ]);
        });

        $recentActivity = $activity->sortByDesc('time')->take(8)->values();

        // الملخص والتحليل
        $mostActiveLocation = Property::selectRaw('location_id, COUNT(*) as total')
            ->groupBy('location_id')
            ->orderByDesc('total')
            ->with('location:id,name')
            ->first();

        $mostCommonCategory = Property::selectRaw('category_id, COUNT(*) as total')
            ->groupBy('category_id')
            ->orderByDesc('total')
            ->with('category:id,name')
            ->first();

        $avgSalePrice = Property::where('status', 'sold')->avg('price');
        $avgRentPrice = Property::where('status', 'rented')->avg('price');

        $totalProperties = Property::count();
$saleRatio = $totalProperties > 0
    ? round(($cards['sold'] / $totalProperties) * 100)
    : 0;

        $pendingReservations = Reservation::where('status', 'pending')->count();

        $summary = [
            'most_active_location' => $mostActiveLocation->location->name ?? '—',
            'most_common_category' => $mostCommonCategory->category->name ?? '—',
            'avg_sale_price'       => $avgSalePrice ? round($avgSalePrice) : 0,
            'avg_rent_price'       => $avgRentPrice ? round($avgRentPrice) : 0,
            'sale_ratio'           => $saleRatio,
            'pending_reservations' => $pendingReservations,
        ];

        return response()->json([
            'cards'                  => $cards,
            'property_distribution'  => $propertyDistribution,
            'reservation_status'     => $reservationStatus,
            'recent_activity'        => $recentActivity,
            'summary'                => $summary,
            'top_viewed'             => $this->topViewed(),
            'requests_by_source'     => $this->requestsBySource(),
            'requests_by_location'   => $this->requestsByLocation(),
        ]);
    }

    /** The five most visited property pages. */
    private function topViewed(): array
    {
        return Property::with('category:id,name')
            ->where('views', '>', 0)
            ->orderByDesc('views')
            ->take(5)
            ->get(['id', 'title', 'views', 'category_id'])
            ->map(fn (Property $p) => [
                'id'       => $p->id,
                'title'    => $p->title,
                'views'    => (int) $p->views,
                'category' => $p->category->name ?? null,
            ])
            ->all();
    }

    /** How many requests each public form brought in. */
    private function requestsBySource(): array
    {
        return [
            ['key' => 'reservations', 'name' => 'طلبات الحجز', 'value' => Reservation::count()],
            ['key' => 'need_requests', 'name' => 'طلبات محتاج إيه', 'value' => NeedRequest::count()],
            ['key' => 'contact', 'name' => 'رسائل التواصل', 'value' => ContactMessage::count()],
            ['key' => 'property_submissions', 'name' => 'عقارات معروضة من أصحابها', 'value' => PropertySubmission::count()],
        ];
    }

    /**
     * Top areas by demand: reservations counted by their property's area,
     * plus "need" requests by the area the visitor asked for.
     */
    private function requestsByLocation(): array
    {
        $fromReservations = Reservation::query()
            ->join('properties', 'properties.id', '=', 'reservations.property_id')
            ->join('locations', 'locations.id', '=', 'properties.location_id')
            ->selectRaw('locations.name as name, COUNT(*) as total')
            ->groupBy('locations.name')
            ->pluck('total', 'name');

        $fromNeeds = NeedRequest::query()
            ->whereNotNull('location')->where('location', '!=', '')
            ->selectRaw('location as name, COUNT(*) as total')
            ->groupBy('location')
            ->pluck('total', 'name');

        $merged = [];
        foreach ([$fromReservations, $fromNeeds] as $set) {
            foreach ($set as $name => $total) {
                $merged[$name] = ($merged[$name] ?? 0) + (int) $total;
            }
        }
        arsort($merged);

        return collect($merged)->take(5)
            ->map(fn ($value, $name) => ['name' => $name, 'value' => $value])
            ->values()->all();
    }
}