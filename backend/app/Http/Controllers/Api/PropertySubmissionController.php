<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Property;
use App\Models\PropertySubmission;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use RuntimeException;

/** "List your property": owners send, staff review, publish or refuse. */
class PropertySubmissionController extends Controller
{
    private const MAX_IMAGES = 6;
    private const MAX_IMAGE_KB = 2048;
    private const RELATIONS = ['propertyType', 'location'];

    public function index()
    {
        return response()->json(PropertySubmission::with(self::RELATIONS)->latest('id')->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'phone' => self::VISITOR_PHONE_RULE,
            'listing_type' => 'required|in:sell,rent',
            'property_type_id' => 'required|integer|exists:property_types,id',
            'location_id' => 'required|integer|exists:locations,id',
            'description' => 'required|string|max:3000',
            'price' => 'required|numeric|min:1|max:1000000000',
            'area' => 'required|integer|min:1|max:100000',
            'rooms' => 'required|integer|min:0|max:100',
            'bathrooms' => 'required|integer|min:0|max:100',
            'floor' => 'nullable|integer|min:-5|max:200',
            'finishing' => 'nullable|in:super_lux,lux,semi_finished,red_brick',
            'furnishing' => 'nullable|in:furnished,unfurnished',
            'images' => 'nullable|array|max:'.self::MAX_IMAGES,
            'images.*' => 'image|mimes:jpg,jpeg,png,webp|max:'.self::MAX_IMAGE_KB,
        ]);

        $paths = array_map(
            fn ($file) => $file->store(PropertySubmission::FOLDER, PropertySubmission::DISK),
            $request->file('images', []),
        );

        PropertySubmission::create(Arr::except($validated, 'images') + ['images' => array_values(array_filter($paths))]);

        return response()->json(['message' => 'Submission received successfully'], 201);
    }

    /** Photos hold people's homes and are unreviewed, so only staff can fetch them. */
    public function image($id, int $index)
    {
        $path = PropertySubmission::findOrFail($id)->images[$index] ?? null;
        abort_if($path === null || ! Storage::disk(PropertySubmission::DISK)->exists($path), 404);

        return Storage::disk(PropertySubmission::DISK)->response($path);
    }

    public function approve(Request $request, $id)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string|max:3000',
            'price' => 'required|numeric|min:1|max:1000000000',
        ]);

        $property = DB::transaction(function () use ($id, $validated) {
            $submission = $this->pendingSubmission($id);
            $property = $this->publish($submission, $validated);
            $submission->update(['status' => PropertySubmission::APPROVED, 'property_id' => $property->id]);

            return $property;
        });

        return response()->json([
            'message' => 'Submission published successfully',
            'data' => $property->load('images'),
        ]);
    }

    public function reject($id)
    {
        [$submission, $photos] = DB::transaction(function () use ($id) {
            $submission = $this->pendingSubmission($id);
            $photos = $submission->images ?? [];
            $submission->update(['status' => PropertySubmission::REJECTED, 'images' => []]);

            return [$submission, $photos];
        });
        Storage::disk(PropertySubmission::DISK)->delete($photos);

        return response()->json(['message' => 'Submission rejected', 'data' => $submission->load(self::RELATIONS)]);
    }

    public function destroy($id)
    {
        PropertySubmission::findOrFail($id)->delete();

        return response()->json(['message' => 'Submission deleted successfully']);
    }

    /**
     * Answered submissions stay as they are, so a double click cannot publish twice.
     * Call it inside a transaction: the lock lasts only as long as that.
     */
    private function pendingSubmission($id): PropertySubmission
    {
        $submission = PropertySubmission::lockForUpdate()->findOrFail($id);

        if ($submission->status !== PropertySubmission::PENDING) {
            throw ValidationException::withMessages(['status' => 'العرض ده اتراجع قبل كده']);
        }

        return $submission;
    }

    /** @param array<string, mixed> $edited wording and price as staff approved them */
    private function publish(PropertySubmission $submission, array $edited): Property
    {
        // Types belong to a category: use that one when it has the right purpose.
        $category = Category::forListing($submission->listing_type)
            ->orderByRaw('id = ? desc', [$submission->propertyType?->category_id ?? 0])
            ->orderBy('id')
            ->first();
        if (! $category || ! $submission->property_type_id || ! $submission->location_id) {
            throw ValidationException::withMessages([
                'status' => 'القسم أو النوع أو المكان بتاع العرض ده اتمسح، ضيف العقار بنفسك من صفحة العقارات',
            ]);
        }

        $property = Property::create($edited + $submission->only([
            'property_type_id', 'location_id', 'area', 'rooms', 'bathrooms', 'floor', 'finishing', 'furnishing',
        ]) + ['category_id' => $category->id, 'status' => 'available', 'featured' => false]);

        foreach ($this->publishPhotos($submission->images ?? []) as $order => $published) {
            $property->images()->create([
                'image_url' => url('storage/'.$published),
                'image_public_id' => 'local_'.basename($published),
                'sort_order' => $order,
            ]);
        }

        return $property;
    }

    /**
     * Copy private photos to the public disk: all of them, or none.
     *
     * @param  array<int, string>  $paths
     * @return array<int, string> paths on the public disk
     */
    private function publishPhotos(array $paths): array
    {
        $copied = [];

        foreach ($paths as $path) {
            $target = 'properties/'.basename($path);
            $photo = Storage::disk(PropertySubmission::DISK)->get($path);

            if ($photo === null || ! Storage::disk('public')->put($target, $photo)) {
                Storage::disk('public')->delete($copied);
                throw new RuntimeException("Could not publish the photo {$path}");
            }
            $copied[] = $target;
        }

        return $copied;
    }
}
