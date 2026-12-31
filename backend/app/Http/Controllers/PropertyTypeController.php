<?php

namespace App\Http\Controllers;

use App\Models\Property;
use App\Models\PropertyType;
use Illuminate\Http\Request;

class PropertyTypeController extends Controller
{
    public function index()
    {
        return response()->json(
            PropertyType::with('category')->get()
        );
    }

    public function store(Request $request)
    {
       
        $request->validate([
            'category_id' => 'required|exists:categories,id',
            'name' => 'required|string|max:255',
            'name_en' => 'nullable|string|max:255',
        ]);

        $propertyType = PropertyType::create([
            'category_id' => $request->category_id,
            'name' => $request->name,
            'name_en' => $request->name_en,
        ]);

        return response()->json([
            'message' => 'Property Type created successfully',
            'data' => $propertyType
        ], 201);
    }

    public function show($id)
    {
        return response()->json(
            PropertyType::with('category')->findOrFail($id)
        );
    }

    public function update(Request $request, $id)
    {
        $propertyType = PropertyType::findOrFail($id);

        $request->validate([
            'category_id' => 'required|exists:categories,id',
            'name' => 'required|string|max:255',
            'name_en' => 'nullable|string|max:255',
        ]);

        $propertyType->update([
            'category_id' => $request->category_id,
            'name' => $request->name,
            'name_en' => $request->name_en,
        ]);

        return response()->json([
            'message' => 'Updated successfully',
            'data' => $propertyType
        ]);
    }

    public function destroy($id)
    {
        $propertyType = PropertyType::findOrFail($id);

        // Deleting it would cascade to its properties and their reservations.
        $count = Property::where('property_type_id', $propertyType->id)->count();
        if ($count > 0) {
            return response()->json([
                'message' => "لا يمكن حذف هذا النوع لأنه مرتبط بعدد {$count} عقارات. يرجى نقلها أو حذفها أولاً."
            ], 422);
        }

        $propertyType->delete();

        return response()->json([
            'message' => 'Deleted successfully'
        ]);
    }
}