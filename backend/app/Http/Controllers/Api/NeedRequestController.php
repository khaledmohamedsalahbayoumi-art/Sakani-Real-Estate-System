<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\ManagesLeads;
use App\Http\Controllers\Controller;
use App\Models\NeedRequest;
use App\Models\Property;
use App\Support\Permissions;
use App\Support\RequestMatcher;
use Illuminate\Http\Request;

class NeedRequestController extends Controller
{
    use ManagesLeads;

    public function index()
    {
        return response()->json(
            NeedRequest::with('assignee')->withCount('staffNotes')->latest('id')->get()
        );
    }

    public function show($id)
    {
        return response()->json($this->findLead($id)->load('assignee'));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'phone' => self::VISITOR_PHONE_RULE,
            'listing_type' => 'required|in:buy,rent',
            'property_type' => 'required|string|max:255',
            'location' => 'required|string|max:255',
            'budget' => 'required|numeric|min:0|max:1000000000',
            'area' => 'nullable|integer|min:0|max:100000',
            'rooms' => 'nullable|integer|min:0|max:100',
            'rent_duration' => 'nullable|string|max:100',
            'notes' => 'nullable|string|max:2000',
        ]);

        return response()->json([
            'message' => 'Request created successfully.',
            'data' => NeedRequest::create($validated),
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $needRequest = $this->updateLead($request, NeedRequest::query(), $id);

        return response()->json([
            'message' => 'Request updated successfully.',
            'data' => $needRequest->load('assignee'),
        ]);
    }

    public function destroy($id)
    {
        $this->findLead($id)->delete();

        return response()->json([
            'message' => 'Request deleted successfully.',
        ]);
    }

    /** Properties on the market that suit this customer, best first. */
    public function matches($id)
    {
        return response()->json(RequestMatcher::propertiesFor($this->findLead($id)));
    }

    /** Customers still looking who may want this property, best first. */
    public function forProperty($propertyId)
    {
        return response()->json(RequestMatcher::requestsFor(
            Property::with(['category', 'location', 'propertyType'])->findOrFail($propertyId)
        ));
    }

    protected function leadPermission(): string
    {
        return Permissions::NEEDS_MANAGE;
    }

    protected function findLead(int|string $id): NeedRequest
    {
        return NeedRequest::findOrFail($id);
    }
}
