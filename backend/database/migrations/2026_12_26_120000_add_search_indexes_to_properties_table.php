<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('properties', function (Blueprint $table) {
            $table->index(['category_id', 'status']);
            $table->index('location_id');
            $table->index('price');
            $table->index('area');
            $table->index('featured');
            $table->index('created_at');
        });

        Schema::table('property_amenities', function (Blueprint $table) {
            $table->unique(['property_id', 'amenity_id']);
        });
    }

    public function down(): void
    {
        Schema::table('property_amenities', function (Blueprint $table) {
            $table->dropUnique(['property_id', 'amenity_id']);
        });

        Schema::table('properties', function (Blueprint $table) {
            $table->dropIndex(['category_id', 'status']);
            $table->dropIndex(['location_id']);
            $table->dropIndex(['price']);
            $table->dropIndex(['area']);
            $table->dropIndex(['featured']);
            $table->dropIndex(['created_at']);
        });
    }
};
