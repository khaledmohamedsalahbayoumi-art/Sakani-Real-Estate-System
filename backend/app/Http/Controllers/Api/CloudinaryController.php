<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CloudinaryController extends Controller
{
    /** The only folders the dashboard uploads to (see PropertyForm.jsx). */
    private const FOLDERS = ['sakani/properties/images', 'sakani/properties/videos'];

 public function signature(Request $request)
{
    // The folder goes into the signed string, so free text could add any other
    // upload option (overwrite, public_id...) to the signature.
    $folder = $request->validate([
        'folder' => ['required', 'string', Rule::in(self::FOLDERS)],
    ])['folder'];

    $timestamp = time();
    $apiSecret = config('cloudinary.api_secret');

    if (!$apiSecret || !config('cloudinary.api_key') || !config('cloudinary.cloud_name')) {
        return response()->json(['message' => 'رفع الملفات السحابي غير مُفعّل على السيرفر'], 503);
    }

    $signature = sha1(
        "folder={$folder}&timestamp={$timestamp}" . $apiSecret
    );

    return response()->json([
        'timestamp'  => $timestamp,
        'signature'  => $signature,
        'cloud_name' => config('cloudinary.cloud_name'),
        'api_key'    => config('cloudinary.api_key'),
    ]);
}
}