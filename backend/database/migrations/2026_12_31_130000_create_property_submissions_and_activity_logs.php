<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('property_images', fn (Blueprint $table) => $table->unsignedInteger('sort_order')->default(0));

        Schema::create('property_submissions', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('phone', 20);
            $table->string('listing_type', 10);
            $table->foreignId('property_type_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('location_id')->nullable()->constrained()->nullOnDelete();
            $table->text('description');
            $table->decimal('price', 12, 2);
            $table->unsignedInteger('area');
            $table->unsignedInteger('rooms');
            $table->unsignedInteger('bathrooms');
            $table->integer('floor')->nullable();
            $table->string('finishing', 30)->nullable();
            $table->string('furnishing', 30)->nullable();
            $table->json('images')->nullable();
            $table->string('status', 20)->default('pending')->index();
            $table->foreignId('property_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('activity_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('username');
            $table->string('action', 20);
            $table->string('subject_type', 40)->index();
            $table->unsignedBigInteger('subject_id')->nullable();
            $table->string('label')->nullable();
            $table->json('changes')->nullable();
            $table->timestamp('created_at')->nullable()->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('activity_logs');
        Schema::dropIfExists('property_submissions');
        Schema::table('property_images', fn (Blueprint $table) => $table->dropColumn('sort_order'));
    }
};
