<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PropertyImage;
use Illuminate\Http\Request;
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
        ]);

        return response()->json([
            'message' => 'Image added successfully',
            'data' => $image
        ], 201);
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