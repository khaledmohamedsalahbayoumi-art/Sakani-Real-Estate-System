<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SiteText;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * Texts the admin changed on the store. The store loads the whole map once per
 * visit; every text without an entry keeps its built-in wording.
 */
class SiteTextController extends Controller
{
    private const CACHE_KEY = 'site_texts:overrides';
    private const MAX_PER_SAVE = 500;

    public function index(): JsonResponse
    {
        $overrides = Cache::rememberForever(self::CACHE_KEY, fn () => SiteText::overrides());

        // `(object)` keeps an empty map as {} rather than [].
        return response()->json(['data' => (object) $overrides]);
    }

    /**
     * Save a batch of edits. An item with both values empty goes back to the
     * built-in text.
     */
    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'texts' => 'required|array|max:' . self::MAX_PER_SAVE,
            'texts.*.key' => 'required|string|max:2000',
            'texts.*.ar' => 'nullable|string|max:5000',
            'texts.*.en' => 'nullable|string|max:5000',
        ]);

        DB::transaction(function () use ($validated) {
            foreach ($validated['texts'] as $item) {
                $hash = SiteText::hashKey($item['key']);
                $ar = $this->clean($item['ar'] ?? null);
                $en = $this->clean($item['en'] ?? null);

                if ($ar === null && $en === null) {
                    SiteText::where('key_hash', $hash)->first()?->delete();
                    continue;
                }

                SiteText::updateOrCreate(
                    ['key_hash' => $hash],
                    ['key' => $item['key'], 'ar' => $ar, 'en' => $en],
                );
            }
        });

        Cache::forget(self::CACHE_KEY);

        return response()->json([
            'message' => 'تم حفظ النصوص',
            'data' => (object) SiteText::overrides(),
        ]);
    }

    private function clean(?string $value): ?string
    {
        $value = trim((string) $value);

        return $value === '' ? null : $value;
    }
}
