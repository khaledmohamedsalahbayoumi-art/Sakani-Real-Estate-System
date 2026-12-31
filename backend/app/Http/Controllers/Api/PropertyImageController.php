<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Property;
use App\Models\PropertyImage;
use App\Support\ActivityRecorder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PropertyImageController extends Controller
{
    public function index()
    {
        return response()->json(PropertyImage::all());
    }

    public function store(Request $request)
    {
        $request->validate([
            'property_id' => 'required|exists:properties,id',
            'image' => 'nullable|image|max:10240',
            'image_url' => 'required_without:image|nullable|url:https|max:255',
            'image_public_id' => 'nullable|string|max:255',
        ]);

        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('properties', 'public');
            $imageUrl = url('storage/' . $path);
            $publicId = 'local_' . basename($path);
        } else {
            $imageUrl = $request->image_url;
            $publicId = $request->image_public_id ?? 'img_' . uniqid();
        }

        $image = PropertyImage::create([
            'property_id' => $request->property_id,
            'image_url' => $imageUrl,
            'image_public_id' => $publicId,
            'sort_order' => 1 + (int) PropertyImage::where('property_id', $request->property_id)->max('sort_order'),
        ]);

        return response()->json([
            'message' => 'Image added successfully',
            'data' => $image
        ], 201);
    }

    /** Save the order staff dragged the photos into; the first one is the main photo. */
    public function reorder(Request $request, Property $property)
    {
        $ids = $request->validate([
            'ids' => 'required|array|max:200',
            'ids.*' => 'integer|distinct',
        ])['ids'];

        // Photos added meanwhile by someone else are missing from the list: keep them last.
        $current = $property->images()->pluck('id')->all();
        $ordered = array_values(array_unique([...array_intersect($ids, $current), ...$current]));

        DB::transaction(function () use ($ordered) {
            foreach ($ordered as $position => $id) {
                PropertyImage::whereKey($id)->update(['sort_order' => $position]);
            }
        });

        if ($ordered !== $current) {
            ActivityRecorder::recordUpdate($property, ['images_order']);
        }

        return response()->json([
            'message' => 'Images reordered successfully',
            'data' => $property->images()->get(),
        ]);
    }

    public function show($id)
    {
        return response()->json(PropertyImage::findOrFail($id));
    }

    public function update(Request $request, $id)
    {
        $image = PropertyImage::findOrFail($id);

        $image->update($request->validate([
            'property_id' => 'sometimes|required|exists:properties,id',
            'image_url' => 'sometimes|required|url:https|max:255',
            'image_public_id' => 'sometimes|required|string|max:255',
        ]));

        return response()->json([
            'message' => 'Image updated successfully',
            'data' => $image
        ]);
    }

    public function destroy($id)
    {
        PropertyImage::findOrFail($id)->delete();

        return response()->json([
            'message' => 'Image deleted successfully'
        ]);
    }
}