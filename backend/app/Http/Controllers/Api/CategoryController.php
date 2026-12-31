<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Property;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    public function index()
    {
        $categories = Category::withCount('properties')
            ->orderBy('id', 'asc')
            ->get();

        return response()->json($categories);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255|unique:categories,name',
            'slug' => 'nullable|string|max:255|unique:categories,slug',
            'icon' => 'nullable|string',
            'name_en' => 'nullable|string|max:255',
        ]);

        $slug =$request->filled('slug')
            ? Str::slug($request->slug)
            : Str::slug($request->name);

        if (empty($slug)) {
            $slug = 'category-' . time();
        }

        $category = Category::create([
            'name' => $request->name,
            'name_en' => $request->name_en,
            'slug' => $slug,
            'icon' => $request->icon
        ]);

        $category->loadCount('properties');

        return response()->json([
            'message' => 'تم إنشاء القسم بنجاح',
            'data'    => $category
        ], 201);
    }

    public function show($id)
    {
        $query = Category::withCount('properties')
            ->with([
                'properties.location',
                'properties.propertyType',
                'properties.images',
                'properties.amenities'
            ]);

        if (is_numeric($id)) {
            $category = $query->find($id);
        } else {
            $category = $query->where('slug', $id)->orWhere('name', $id)->first();
        }

        if (!$category) {
            return response()->json([
                'message' => 'القسم غير موجود'
            ], 404);
        }

        return response()->json($category);
    }

    public function update(Request $request, $id)
    {
        $category = Category::findOrFail($id);

        $request->validate([
            'name' => 'required|string|max:255|unique:categories,name,' . $id,
            'slug' => 'nullable|string|max:255|unique:categories,slug,' . $id,
            'icon' => 'nullable|string',
            'name_en' => 'nullable|string|max:255',
        ]);

        $data = [
            'name' => $request->name,
            'name_en' => $request->name_en,
            'icon' => $request->icon
        ];

        if ($request->filled('slug')) {
            $data['slug'] = Str::slug($request->slug);
        }

        $category->update($data);
        $category->loadCount('properties');

        return response()->json([
            'message' => 'تم تعديل القسم بنجاح',
            'data'    => $category
        ]);
    }

    public function destroy($id)
    {
        $category = Category::withCount('properties')->findOrFail($id);

        if ($category->properties_count > 0) {
            return response()->json([
                'message' => "لا يمكن حذف هذا القسم لأنه يحتوي على {$category->properties_count} عقارات مرتبطة به. يرجى نقل أو حذف العقارات التابعة له أولاً."
            ], 422);
        }

        // Its types are deleted with it, and they cascade to properties that may
        // be filed under another category.
        if (Property::whereHas('propertyType', fn ($query) => $query->where('category_id', $category->id))->exists()) {
            return response()->json([
                'message' => 'لا يمكن حذف هذا القسم لأن أنواع العقارات التابعة له مستخدمة في عقارات بأقسام أخرى. يرجى تعديلها أولاً.'
            ], 422);
        }

        $category->delete();

        return response()->json([
            'message' => 'تم حذف القسم بنجاح'
        ]);
    }
}