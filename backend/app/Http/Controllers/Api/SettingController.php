<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\Request;

class SettingController extends Controller
{
    private const LINK_MESSAGES = [
        'facebook.url'   => 'لينك فيسبوك لازم يبدأ بـ https://',
        'instagram.url'  => 'لينك إنستجرام لازم يبدأ بـ https://',
        'whatsapp.regex' => 'رقم واتساب لازم يكون أرقام بس (ممكن يبدأ بـ +).',
    ];

    public function index()
    {
        return response()->json(Setting::first());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'site_name' => 'required|string|max:255',
            'phone' => 'required|string|max:20',
            'email' => 'required|email',
            'address' => 'nullable|string',
            'facebook' => 'nullable|url:https|max:255',
            'instagram' => 'nullable|url:https|max:255',
            'whatsapp' => 'nullable|string|max:20|regex:/^\+?[0-9 ]{6,20}$/',
            'about' => 'nullable|string',
        ], self::LINK_MESSAGES);

        $setting = Setting::create($validated);

        return response()->json([
            'message' => 'Settings saved successfully',
            'data' => $setting
        ], 201);
    }

    public function update(Request $request, $id = null)
    {
        $setting = Setting::first() ?? new Setting();

        $validated = $request->validate([
            'site_name' => 'sometimes|required|string|max:255',
            'site_name_en' => 'nullable|string|max:255',
            'address_en' => 'nullable|string',
            'about_en' => 'nullable|string',
            'phone' => 'sometimes|required|string|max:20',
            'email' => 'sometimes|required|email',
            'address' => 'nullable|string',
            'facebook' => 'nullable|url:https|max:255',
            'instagram' => 'nullable|url:https|max:255',
            'whatsapp' => 'nullable|string|max:20|regex:/^\+?[0-9 ]{6,20}$/',
            'about' => 'nullable|string',
        ], self::LINK_MESSAGES);

        $setting->fill($validated);
        $setting->save();

        return response()->json([
            'message' => 'Settings updated successfully',
            'data' => $setting
        ]);
    }

    public function destroy($id)
    {
        Setting::findOrFail($id)->delete();

        return response()->json([
            'message' => 'Settings deleted successfully'
        ]);
    }
}