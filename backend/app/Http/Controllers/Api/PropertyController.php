<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Property;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;

class PropertyController extends Controller
{
    private const RELATIONS = ['category', 'propertyType', 'location', 'images', 'amenities'];
    private const MAX_PER_PAGE = 48;

    /**
     * Without page/per_page this returns every property (the admin dashboard
     * and the home page rely on that). With either, it returns a paginator.
     */
    public function index(Request $request)
    {
        $filters = $request->validate([
            'category' => 'nullable|string|max:50',
            'location_id' => 'nullable|integer',
            'property_type_id' => 'nullable|integer',
            'min_price' => 'nullable|numeric|min:0',
            'max_price' => 'nullable|numeric|min:0',
            'min_area' => 'nullable|integer|min:0',
            'max_area' => 'nullable|integer|min:0',
            'rooms' => 'nullable|integer|min:0',
            'bathrooms' => 'nullable|integer|min:0',
            'finishing' => 'nullable|in:super_lux,lux,semi_finished,red_brick',
            'furnishing' => 'nullable|in:furnished,unfurnished',
            'status' => 'nullable|in:available,reserved,sold,rented',
            'featured' => 'nullable|boolean',
            'exclude' => 'nullable|integer',
            'q' => 'nullable|string|max:100',
            'sort' => 'nullable|in:' . implode(',', array_keys(Property::SORTS)),
            'per_page' => 'nullable|integer|min:1|max:' . self::MAX_PER_PAGE,
            'page' => 'nullable|integer|min:1',
        ]);

        $query = Property::with(self::RELATIONS)->filter($filters);

        if (!$request->hasAny(['page', 'per_page'])) {
            return response()->json($query->get());
        }

        return response()->json(
            $query->paginate($filters['per_page'] ?? 12)->withQueryString()
        );
    }

    public function byCategory($category)
    {
        return response()->json(
            Property::with(self::RELATIONS)->inCategory($category)->latest()->get()
        );
    }

    /** Public: count one visit to a property's page. */
    public function recordView(Property $property)
    {
        $property->increment('views');

        return response()->json(['views' => $property->views]);
    }


    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'title_en' => 'nullable|string|max:255',
            'description_en' => 'nullable|string',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            'price' => 'required|numeric|min:0',
            'property_type_id' => 'required|exists:property_types,id',
            'category_id' => 'required|exists:categories,id',
            'location_id' => 'required|exists:locations,id',
            'area' => 'required|integer',
            'rooms' => 'required|integer',
            'bathrooms' => 'required|integer',
            'floor' => 'nullable|integer',
            'balconies' => 'nullable|integer',
            'finishing' => 'nullable|in:super_lux,lux,semi_finished,red_brick',
            'furnishing' => 'nullable|in:furnished,unfurnished',
            'video_url' => 'nullable|url:https|max:255',
            'video_public_id' => 'nullable|string|max:255',
            'status' => 'nullable|in:available,reserved,sold,rented',
            'featured' => 'boolean',
            'amenities' => 'nullable|array',
            'amenities.*' => 'integer|exists:amenities,id',
        ]);

        $property = Property::create([
            'title' => $request->title,
            'description' => $request->description,
            'title_en' => $request->title_en,
            'description_en' => $request->description_en,
            'price' => $request->price,
            'property_type_id' => $request->property_type_id,
            'category_id' => $request->category_id,
            'location_id' => $request->location_id,
            'latitude' => $request->latitude,
            'longitude' => $request->longitude,
            'area' => $request->area,
            'rooms' => $request->rooms,
            'bathrooms' => $request->bathrooms,
            'floor' => $request->floor,
            'balconies' => $request->balconies,
            'finishing' => $request->finishing,
            'furnishing' => $request->furnishing,
            'video_url' => $request->video_url,
            'video_public_id' => $request->video_public_id,
            'status' => $request->status ?? 'available',
            'featured' => $request->featured ?? false,
        ]);
    
        if ($request->filled('amenities')) {
            $property->amenities()->sync($request->amenities);
        }

        return response()->json([
            'message' => 'Property created successfully',
            'data' => Property::with('category', 'propertyType', 'location', 'images', 'amenities')->find($property->id)
        ], 201);
    }

    public function show($id)
    {
        $property = Property::with('category', 'propertyType', 'location', 'images', 'amenities')->findOrFail($id);
        return response()->json($property);
    }

    public function update(Request $request, $id)
    {
        $property = Property::findOrFail($id);

        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'description' => 'sometimes|required|string',
            'title_en' => 'nullable|string|max:255',
            'description_en' => 'nullable|string',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            'price' => 'sometimes|required|numeric|min:0',
            'property_type_id' => 'sometimes|required|exists:property_types,id',
            'category_id' => 'sometimes|required|exists:categories,id',
            'location_id' => 'sometimes|required|exists:locations,id',
            'area' => 'sometimes|required|integer',
            'rooms' => 'sometimes|required|integer',
            'bathrooms' => 'sometimes|required|integer',
            'floor' => 'nullable|integer',
            'balconies' => 'nullable|integer',
            'finishing' => 'nullable|in:super_lux,lux,semi_finished,red_brick',
            'furnishing' => 'nullable|in:furnished,unfurnished',
            'video_url' => 'nullable|url:https|max:255',
            'video_public_id' => 'nullable|string|max:255',
            'status' => 'nullable|in:available,reserved,sold,rented',
            'featured' => 'boolean',
            'amenities' => 'nullable|array',
            'amenities.*' => 'integer|exists:amenities,id',
        ]);

        $property->update(Arr::except($validated, 'amenities'));

        if ($request->has('amenities')) {
            $property->amenities()->sync($request->amenities ?? []);
        }

        return response()->json([
            'message' => 'Property updated successfully',
            'data' => Property::with('category', 'propertyType', 'location', 'images', 'amenities')->find($property->id)
        ]);
    }

    public function destroy($id)
    {
        Property::findOrFail($id)->delete();
        return response()->json(['message' => 'Property deleted successfully']);
    }
}