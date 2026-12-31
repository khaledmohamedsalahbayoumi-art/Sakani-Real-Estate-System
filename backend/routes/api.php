<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\LocationController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\AmenityController;
use App\Http\Controllers\Api\PropertyController;
use App\Http\Controllers\Api\PropertyImageController;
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

// Public Read Endpoints
Route::get('/locations', [LocationController::class, 'index']);
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/categories/{category}', [CategoryController::class, 'show']);
Route::get('/amenities', [AmenityController::class, 'index']);
Route::get('/property-types', [PropertyTypeController::class, 'index']);
Route::get('/settings', [SettingController::class, 'index']);

/*
|--------------------------------------------------------------------------
| Protected Routes (Admin)
|--------------------------------------------------------------------------
*/

Route::middleware(['auth:sanctum', 'admin'])->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    Route::apiResource('locations', LocationController::class)->except(['index']);
    Route::apiResource('categories', CategoryController::class)->except(['index', 'show']);
    Route::apiResource('amenities', AmenityController::class)->except(['index']);
    Route::apiResource('property-types', PropertyTypeController::class)->except(['index']);
    Route::apiResource('settings', SettingController::class)->except(['index']);
    Route::apiResource('users', UserController::class)->only(['index', 'show']);
    Route::middleware('throttle:password-check')->group(function () {
        Route::apiResource('users', UserController::class)->only(['store', 'update', 'destroy']);
        Route::put('/admin/credentials', [AuthController::class, 'updateCredentials']);
    });

    Route::post('/properties', [PropertyController::class, 'store']);
    Route::put('/properties/{property}', [PropertyController::class, 'update']);
    Route::delete('/properties/{property}', [PropertyController::class, 'destroy']);
    Route::apiResource('property-images', PropertyImageController::class);
    Route::apiResource('reservations', ReservationController::class)->except(['store']);
    Route::apiResource('need-requests', NeedRequestController::class)->except(['store']);
    Route::apiResource('contact-messages', ContactMessageController::class)->except(['store']);

    Route::get('/dashboard', [DashboardController::class, 'index']);
    Route::get('/notifications', [DashboardController::class, 'notifications']);
    Route::get('/statistics', [StatisticsController::class, 'index']);
    Route::post('/cloudinary/signature', [CloudinaryController::class, 'signature']);
    Route::put('/site-texts', [SiteTextController::class, 'update']);
});