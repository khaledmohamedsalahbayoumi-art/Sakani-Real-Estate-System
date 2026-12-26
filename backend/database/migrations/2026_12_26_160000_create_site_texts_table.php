<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Admin overrides for the store's built-in texts. `key` is the Arabic source
 * text the store passes to t(); `key_hash` (sha256) makes it uniquely indexable
 * on any database regardless of the text's length.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('site_texts', function (Blueprint $table) {
            $table->id();
            $table->char('key_hash', 64)->unique();
            $table->text('key');
            $table->text('ar')->nullable();
            $table->text('en')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('site_texts');
    }
};
