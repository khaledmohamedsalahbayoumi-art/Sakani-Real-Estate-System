<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Optional English versions of admin-entered text. The Arabic column stays the
 * source of truth; the site falls back to it when the English one is empty.
 */
return new class extends Migration
{
    /** table => [column => type] */
    private const COLUMNS = [
        'properties' => ['title_en' => 'string', 'description_en' => 'text'],
        'locations' => ['name_en' => 'string'],
        'categories' => ['name_en' => 'string'],
        'property_types' => ['name_en' => 'string'],
        'amenities' => ['name_en' => 'string'],
        'settings' => ['site_name_en' => 'string', 'address_en' => 'text', 'about_en' => 'text'],
    ];

    public function up(): void
    {
        foreach (self::COLUMNS as $table => $columns) {
            Schema::table($table, function (Blueprint $blueprint) use ($columns) {
                foreach ($columns as $column => $type) {
                    $blueprint->{$type}($column)->nullable();
                }
            });
        }
    }

    public function down(): void
    {
        foreach (self::COLUMNS as $table => $columns) {
            Schema::table($table, function (Blueprint $blueprint) use ($columns) {
                $blueprint->dropColumn(array_keys($columns));
            });
        }
    }
};
