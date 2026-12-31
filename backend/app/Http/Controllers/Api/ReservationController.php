<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\ManagesLeads;
use App\Http\Controllers\Controller;
use App\Models\Property;
use App\Models\Reservation;
use App\Support\LeadStage;
use App\Support\Permissions;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class ReservationController extends Controller
{
    use ManagesLeads;

    private const RELATIONS = [
        'property.category',
        'property.propertyType',
        'property.location',
        'property.images',
        'property.amenities',
        'assignee',
    ];

    public function index()
    {
        return response()->json(
            Reservation::with(self::RELATIONS)->withCount('staffNotes')->latest('id')->get()
        );
    }

    public function store(Request $request)
    {
        // Locking the property makes simultaneous bookings of one time wait for each other.
        $reservation = DB::transaction(function () use ($request) {
            Property::whereKey($request->input('property_id'))->lockForUpdate()->first();

            return Reservation::create($this->validateBooking($request) + ['status' => LeadStage::PENDING]);
        });

        return response()->json([
            'message' => 'Reservation created successfully',
            'data' => $reservation,
        ], 201);
    }

    /** @return array<string, mixed> */
    private function validateBooking(Request $request): array
    {
        return $request->validate([
            'property_id' => 'required|integer|exists:properties,id',
            'name' => 'required|string|max:255',
            'phone' => self::VISITOR_PHONE_RULE,
            'message' => 'nullable|string|max:2000',
            'viewing_at' => ['bail', 'nullable', 'date_format:'.Reservation::VIEWING_FORMAT, $this->bookableTime($request)],
        ]);

    }

    public function show($id)
    {
        return response()->json(Reservation::with(self::RELATIONS)->findOrFail($id));
    }

    public function update(Request $request, $id)
    {
        // Staff may move a viewing to any time they agreed on with the customer.
        $reservation = $this->updateLead($request, Reservation::query(), $id, [
            'viewing_at' => 'sometimes|nullable|date_format:'.Reservation::VIEWING_FORMAT,
        ]);

        return response()->json([
            'message' => 'Reservation updated successfully',
            'data' => $reservation->load('assignee'),
        ]);
    }

    public function destroy($id)
    {
        $this->findLead($id)->delete();

        return response()->json([
            'message' => 'Reservation deleted successfully',
        ]);
    }

    protected function leadPermission(): string
    {
        return Permissions::RESERVATIONS_MANAGE;
    }

    protected function findLead(int|string $id): Reservation
    {
        return Reservation::findOrFail($id);
    }

    /** A visitor's viewing: ahead of now, in working hours, and not already taken. */
    private function bookableTime(Request $request): Closure
    {
        return function (string $attribute, string $value, Closure $fail) use ($request) {
            $zone = Reservation::VIEWING_TIMEZONE;
            $time = Carbon::createFromFormat(Reservation::VIEWING_FORMAT, $value, $zone);

            if ($time->isPast() || $time->gt(now($zone)->addDays(Reservation::VIEWING_MAX_DAYS_AHEAD))) {
                $fail('اختار ميعاد جاي خلال 60 يوم');

                return;
            }

            if ($time->minute !== 0 || $time->hour < Reservation::VIEWING_FIRST_HOUR || $time->hour > Reservation::VIEWING_LAST_HOUR) {
                $fail('المعاينات من 10 الصبح لحد 8 بالليل');

                return;
            }

            $taken = Reservation::open()
                ->where('property_id', $request->input('property_id'))
                ->where('viewing_at', $time->format('Y-m-d H:i:s'))
                ->exists();

            if ($taken) {
                $fail('الميعاد ده محجوز، اختار ميعاد تاني');
            }
        };
    }
}
