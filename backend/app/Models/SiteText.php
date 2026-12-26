<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SiteText extends Model
{
    protected $fillable = ['key', 'key_hash', 'ar', 'en'];

    public static function hashKey(string $key): string
    {
        return hash('sha256', $key);
    }

    /** @return array<string, array{ar: ?string, en: ?string}> */
    public static function overrides(): array
    {
        return static::query()->get(['key', 'ar', 'en'])
            ->mapWithKeys(fn (self $t) => [$t->key => ['ar' => $t->ar, 'en' => $t->en]])
            ->all();
    }
}
