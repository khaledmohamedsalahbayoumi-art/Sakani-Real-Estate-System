<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\LocationController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\AmenityController;
use App\Http\Controllers\Api\PropertyController;
use App\Http\Controllers\Api\PropertyImageController;
use App\Http\Controllers\Api\PropertySubmissionController;
use App\Http\Controllers\Api\ActivityLogController;
use App\Http\Controllers\Api\ReservationController;
use App\Http\Controllers\Api\NeedRequestController;
use App\Http\Controllers\Api\ContactMessageController;
use App\Http\Controllers\Api\SettingController;
use App\Http\Controllers\PropertyTypeController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\StatisticsController;
use App\Http\Controllers\Api\CloudinaryController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\SiteTextController;
use App\Support\Permissions;

/*
|--------------------------------------------------------------------------
| Public Routes
|--------------------------------------------------------------------------
*/

Route::post('/login', [AuthController::class, 'login'])->name('login');
Route::get('/site-texts', [SiteTextController::class, 'index']);
Route::post('/login-status', [AuthController::class, 'loginStatus'])->middleware('throttle:30,1');
Route::post('/contact-messages', [ContactMessageController::class, 'store'])->middleware('throttle:public-forms');
Route::post('/reservations', [ReservationController::class, 'store'])->middleware('throttle:public-forms');
Route::get('/properties', [PropertyController::class, 'index']);
Route::get('/properties/{property}', [PropertyController::class, 'show']);
Route::get('/properties/category/{category}', [PropertyController::class, 'byCategory']);
Route::post('/properties/{property}/view', [PropertyController::class, 'recordView'])
    ->middleware('throttle:30,1');
Route::post('/need-requests', [NeedRequestController::class, 'store'])->middleware('throttle:public-forms');
Route::post('/property-submissions', [PropertySubmissionController::class, 'store'])->middleware('throttle:property-offers');

// Public Read Endpoints
Route::get('/locations', [LocationController::class, 'index']);
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/categories/{category}', [CategoryController::class, 'show']);
Route::get('/amenities', [AmenityController::class, 'index']);
Route::get('/property-types', [PropertyTypeController::class, 'index']);
Route::get('/settings', [SettingController::class, 'index']);

/*
|--------------------------------------------------------------------------
| Dashboard Routes
|--------------------------------------------------------------------------
| Admins can use all of them. A supervisor needs the permission named on the
| group; see App\Support\Permissions.
*/

$can = fn (string $permission) => Route::middleware(['auth:sanctum', "staff:{$permission}"]);

// Any dashboard account. The answers only hold what the account may see.
Route::middleware(['auth:sanctum', 'staff'])->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', function (Request $request) {
        return $request->user();
    });
    Route::put('/admin/credentials', [AuthController::class, 'updateCredentials'])
        ->middleware('throttle:password-check');
    Route::get('/dashboard', [DashboardController::class, 'index']);
    Route::get('/notifications', [DashboardController::class, 'notifications']);
});

// Admins only.
Route::middleware(['auth:sanctum', 'admin'])->group(function () {
    Route::apiResource('users', UserController::class)->only(['index', 'show']);
    Route::apiResource('users', UserController::class)->only(['store', 'update', 'destroy'])
        ->middleware('throttle:password-check');
    Route::apiResource('settings', SettingController::class)->only(['store', 'show', 'destroy']);
    Route::get('/activity-logs', [ActivityLogController::class, 'index']);
});

$can(Permissions::PROPERTIES_MANAGE)->group(function () {
    Route::post('/properties', [PropertyController::class, 'store']);
    Route::put('/properties/{property}', [PropertyController::class, 'update']);
    Route::apiResource('property-images', PropertyImageController::class);
    Route::put('/properties/{property}/images/order', [PropertyImageController::class, 'reorder']);
    Route::apiResource('amenities', AmenityController::class)->except(['index', 'destroy']);
    Route::post('/cloudinary/signature', [CloudinaryController::class, 'signature']);
});
$can(Permissions::PROPERTIES_DELETE)->group(function () {
    Route::delete('/properties/{property}', [PropertyController::class, 'destroy']);
    // Removes the feature from every property that has it.
    Route::apiResource('amenities', AmenityController::class)->only(['destroy']);
});

$can(Permissions::CATEGORIES_MANAGE)->group(function () {
    Route::apiResource('categories', CategoryController::class)->except(['index', 'show']);
    Route::apiResource('property-types', PropertyTypeController::class)->except(['index']);
});
$can(Permissions::LOCATIONS_MANAGE)->group(function () {
    Route::apiResource('locations', LocationController::class)->except(['index']);
});

$can(Permissions::RESERVATIONS_MANAGE)->group(function () {
    Route::get('/reservations/assignees', [ReservationController::class, 'assignees']);
    Route::get('/reservations/{reservation}/notes', [ReservationController::class, 'notes']);
    Route::post('/reservations/{reservation}/notes', [ReservationController::class, 'storeNote']);
    Route::apiResource('reservations', ReservationController::class)->only(['index', 'show', 'update']);
});
$can(Permissions::RESERVATIONS_DELETE)->group(function () {
    Route::apiResource('reservations', ReservationController::class)->only(['destroy']);
});
$can(Permissions::NEEDS_MANAGE)->group(function () {
    Route::get('/need-requests/assignees', [NeedRequestController::class, 'assignees']);
    Route::get('/need-requests/for-property/{property}', [NeedRequestController::class, 'forProperty']);
    Route::get('/need-requests/{needRequest}/matches', [NeedRequestController::class, 'matches']);
    Route::get('/need-requests/{needRequest}/notes', [NeedRequestController::class, 'notes']);
    Route::post('/need-requests/{needRequest}/notes', [NeedRequestController::class, 'storeNote']);
    Route::apiResource('need-requests', NeedRequestController::class)->only(['index', 'show', 'update']);
});
$can(Permissions::NEEDS_DELETE)->group(function () {
    Route::apiResource('need-requests', NeedRequestController::class)->only(['destroy']);
});
$can(Permissions::MESSAGES_MANAGE)->group(function () {
    Route::apiResource('contact-messages', ContactMessageController::class)->only(['index', 'show', 'update']);
});
$can(Permissions::MESSAGES_DELETE)->group(function () {
    Route::apiResource('contact-messages', ContactMessageController::class)->only(['destroy']);
});

$can(Permissions::SUBMISSIONS_MANAGE)->group(function () {
    Route::get('/property-submissions', [PropertySubmissionController::class, 'index']);
    Route::get('/property-submissions/{submission}/images/{index}', [PropertySubmissionController::class, 'image'])
        ->whereNumber('index');
    Route::post('/property-submissions/{submission}/approve', [PropertySubmissionController::class, 'approve']);
    Route::post('/property-submissions/{submission}/reject', [PropertySubmissionController::class, 'reject']);
});
$can(Permissions::SUBMISSIONS_DELETE)->group(function () {
    Route::delete('/property-submissions/{submission}', [PropertySubmissionController::class, 'destroy']);
});

$can(Permissions::STATISTICS_VIEW)->get('/statistics', [StatisticsController::class, 'index']);
$can(Permissions::SITE_TEXTS_MANAGE)->put('/site-texts', [SiteTextController::class, 'update']);
$can(Permissions::SETTINGS_MANAGE)->group(function () {
    Route::apiResource('settings', SettingController::class)->only(['update']);
});
