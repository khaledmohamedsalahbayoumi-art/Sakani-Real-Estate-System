<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Location;
use App\Models\Property;
use Illuminate\Http\Request;

class LocationController extends Controller
{
    // عرض كل الأماكن
    public function index()
    {
        $locations = Location::all();

        return response()->json($locations);
    }

    // إضافة مكان جديد
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255|unique:locations,name',
            'name_en' => 'nullable|string|max:255',
        ]);

        $location = Location::create([
            'name' => $request->name,
            'name_en' => $request->name_en,
        ]);

        return response()->json([
            'message' => 'Location created successfully',
            'data' => $location,
        ], 201);
    }

    // عرض مكان واحد
    public function show($id)
    {
        $location = Location::findOrFail($id);

        return response()->json($location);
    }

    // تعديل مكان
    public function update(Request $request, $id)
    {
        $location = Location::findOrFail($id);

        $request->validate([
            'name' => 'required|string|max:255|unique:locations,name,' . $id,
            'name_en' => 'nullable|string|max:255',
        ]);

        $location->update([
            'name' => $request->name,
            'name_en' => $request->name_en,
        ]);

        return response()->json([
            'message' => 'Location updated successfully',
            'data' => $location,
        ]);
    }

    // حذف مكان
    public function destroy($id)
    {
        $location = Location::findOrFail($id);

        // Deleting it would cascade to its properties and their reservations.
        $count = Property::where('location_id', $location->id)->count();
        if ($count > 0) {
            return response()->json([
                'message' => "لا يمكن حذف هذا المكان لأنه مرتبط بعدد {$count} عقارات. يرجى نقلها أو حذفها أولاً."
            ], 422);
        }

        $location->delete();

        return response()->json([
            'message' => 'Location deleted successfully'
        ]);
    }
}