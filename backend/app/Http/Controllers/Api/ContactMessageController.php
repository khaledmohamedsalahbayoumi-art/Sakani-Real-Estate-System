<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use Illuminate\Http\Request;

class ContactMessageController extends Controller
{
    public function index()
    {
        return response()->json(ContactMessage::all());
    }

    public function store(Request $request)
    {
        $request->validate([
            'name'    => 'required|string|max:255',
            'phone'   => self::VISITOR_PHONE_RULE,
            'email'   => 'nullable|email|max:255',
            'subject' => 'nullable|string|max:255',
            'message' => 'required|string|max:5000'
        ]);

        $contact = ContactMessage::create([
            'name' => $request->name,
            'phone' => $request->phone,
            'email' => $request->email,
            'subject' => $request->subject,
            'message' => $request->message,
            'status' => 'new'
        ]);

        return response()->json([
            'message' => 'Message sent successfully',
            'data' => $contact
        ], 201);
    }

    public function show($id)
    {
        return response()->json(
            ContactMessage::findOrFail($id)
        );
    }

    public function update(Request $request, $id)
    {
        $contact = ContactMessage::findOrFail($id);

        $contact->update($request->validate([
            'status' => 'required|in:new,read,replied',
        ]));

        return response()->json([
            'message' => 'Message updated successfully',
            'data' => $contact
        ]);
    }

    public function destroy($id)
    {
        ContactMessage::findOrFail($id)->delete();

        return response()->json([
            'message' => 'Message deleted successfully'
        ]);
    }
}