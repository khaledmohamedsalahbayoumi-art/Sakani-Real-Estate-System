<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const TABLES = ['reservations', 'need_requests'];

    public function up(): void
    {
        foreach (self::TABLES as $name) {
            // Was an enum of pending/contacted; the stages now live in App\Support\LeadStage.
            Schema::table($name, fn (Blueprint $table) => $table->string('status', 30)->default('pending')->change());
            Schema::table($name, function (Blueprint $table) {
                $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete();
                $table->date('follow_up_at')->nullable();
            });
        }

        Schema::table('reservations', fn (Blueprint $table) => $table->dateTime('viewing_at')->nullable());

        Schema::create('lead_notes', function (Blueprint $table) {
            $table->id();
            $table->morphs('lead');
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('author');
            $table->text('body');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lead_notes');
        Schema::table('reservations', fn (Blueprint $table) => $table->dropColumn('viewing_at'));

        // The status column stays a string: going back to the enum could reject saved stages.
        foreach (self::TABLES as $name) {
            Schema::table($name, function (Blueprint $table) {
                $table->dropConstrainedForeignId('assigned_to');
                $table->dropColumn('follow_up_at');
            });
        }
    }
};
