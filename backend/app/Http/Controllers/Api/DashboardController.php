<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Location;
use App\Models\Property;
use App\Models\PropertySubmission;
use App\Models\Reservation;
use App\Models\NeedRequest;
use App\Models\ContactMessage;
use App\Support\Permissions;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        // Reservations hold customers' names and phones.
        $seesReservations = $request->user()->hasPermission(Permissions::RESERVATIONS_MANAGE);

        $counts = [
            'properties'   => Property::count(),
            'locations'    => Location::count(),
            'categories'   => Category::count(),
            'reservations' => $seesReservations ? Reservation::count() : 0,
        ];

        $recentProperties   = Property::latest()->take(5)->get();
        $recentReservations = $seesReservations ? Reservation::latest()->take(5)->get() : [];

        // آخر 6 شهور (بما فيهم الشهر الحالي)
        $months = collect(range(5, 0))->map(function ($i) {
            return now()->subMonths($i)->format('Y-m');
        })->values();

        $startDate = now()->subMonths(5)->startOfMonth();

        $propertiesMonthly = Property::where('created_at', '>=', $startDate)
            ->get(['created_at'])
            ->groupBy(fn ($p) => $p->created_at->format('Y-m'))
            ->map->count();

        $reservationsMonthly = $seesReservations
            ? Reservation::where('created_at', '>=', $startDate)
                ->get(['created_at'])
                ->groupBy(fn ($r) => $r->created_at->format('Y-m'))
                ->map->count()
            : [];

        $monthlyStats = $months->map(function ($month) use ($propertiesMonthly, $reservationsMonthly) {
            return [
                'month'        => $month,
                'properties'   => $propertiesMonthly[$month] ?? 0,
                'reservations' => $reservationsMonthly[$month] ?? 0,
            ];
        });

        // توزيع العقارات حسب القسم
        $categoryDistribution = Property::selectRaw('category_id, COUNT(*) as total')
            ->groupBy('category_id')
            ->with('category:id,name')
            ->get()
            ->map(function ($row) {
                return [
                    'name'  => $row->category->name ?? 'غير محدد',
                    'value' => $row->total,
                ];
            });

        return response()->json([
            'counts'                => $counts,
            'recent_properties'     => $recentProperties,
            'recent_reservations'   => $recentReservations,
            'monthly_stats'         => $monthlyStats,
            'category_distribution' => $categoryDistribution,
        ]);
    }

    public function notifications(Request $request)
    {
        $user = $request->user();

        $reservations = !$user->hasPermission(Permissions::RESERVATIONS_MANAGE) ? collect() : Reservation::with('property:id,title')
            ->latest()
            ->take(15)
            ->get()
            ->map(function ($r) {
                return [
                    'id'          => 'reservation_' . $r->id,
                    'entity_id'   => $r->id,
                    'category'    => 'reservation',
                    'title'       => 'طلب حجز عقار جديد',
                    'client_name' => $r->name,
                    'phone'       => $r->phone,
                    'subtitle'    => $r->property ? $r->property->title : ($r->message ? Str::limit($r->message, 45) : 'حجز عقار'),
                    'status'      => $r->status,
                    'link'        => '/dashboard/reservations',
                    'created_at'  => $r->created_at ? $r->created_at->toISOString() : now()->toISOString(),
                ];
            });

        $needs = !$user->hasPermission(Permissions::NEEDS_MANAGE) ? collect() : NeedRequest::latest()
            ->take(15)
            ->get()
            ->map(function ($n) {
                $isRent = ($n->listing_type === 'rent' || $n->listing_type === 'إيجار');
                $typeLabel = $isRent ? 'طلب إيجار جديد (محتاج إيه؟)' : 'طلب شراء جديد (محتاج إيه؟)';
                $details = trim(($n->property_type ?? 'عقار') . ($n->location ? ' في ' . $n->location : ''));
                if ($n->budget) {
                    $details .= ' - ميزانية: ' . number_format($n->budget) . ' ج.م';
                }
                return [
                    'id'          => 'need_' . $n->id,
                    'entity_id'   => $n->id,
                    'category'    => $isRent ? 'need_rent' : 'need_buy',
                    'title'       => $typeLabel,
                    'client_name' => $n->name,
                    'phone'       => $n->phone,
                    'subtitle'    => $details,
                    'status'      => $n->status,
                    'link'        => '/dashboard/need-requests',
                    'created_at'  => $n->created_at ? $n->created_at->toISOString() : now()->toISOString(),
                ];
            });

        $messages = !$user->hasPermission(Permissions::MESSAGES_MANAGE) ? collect() : ContactMessage::latest()
            ->take(15)
            ->get()
            ->map(function ($m) {
                return [
                    'id'          => 'message_' . $m->id,
                    'entity_id'   => $m->id,
                    'category'    => 'contact',
                    'title'       => 'رسالة تواصل جديدة',
                    'client_name' => $m->name,
                    'phone'       => $m->phone,
                    'subtitle'    => $m->subject ?: Str::limit($m->message, 45),
                    'status'      => $m->status,
                    'link'        => '/dashboard/contact-messages',
                    'created_at'  => $m->created_at ? $m->created_at->toISOString() : now()->toISOString(),
                ];
            });

        $offers = !$user->hasPermission(Permissions::SUBMISSIONS_MANAGE) ? collect() : PropertySubmission::with(['propertyType', 'location'])
            ->latest()
            ->take(15)
            ->get()
            ->map(fn (PropertySubmission $s) => [
                'id'          => 'offer_' . $s->id,
                'entity_id'   => $s->id,
                'category'    => 'offer',
                'title'       => 'عقار معروض من مالكه',
                'client_name' => $s->name,
                'phone'       => $s->phone,
                'subtitle'    => trim(($s->propertyType->name ?? 'عقار') . ($s->location ? ' في ' . $s->location->name : '')),
                'status'      => $s->status,
                'link'        => '/dashboard/property-submissions',
                'created_at'  => $s->created_at->toISOString(),
            ]);

        $all = $reservations->concat($needs)->concat($messages)->concat($offers)
            ->sortByDesc('created_at')
            ->values()
            ->take(25);

        return response()->json([
            'notifications' => $all,
            'counts'        => [
                'total'        => $all->count(),
                'reservations' => $reservations->count(),
                'needs'        => $needs->count(),
                'messages'     => $messages->count(),
                'offers'       => $offers->count(),
            ]
        ]);
    }
}