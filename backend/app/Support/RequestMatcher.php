<?php

namespace App\Support;

use App\Models\NeedRequest;
use App\Models\Property;
use Illuminate\Support\Collection;

/**
 * Pairs "what do you need?" requests with properties. Purpose (buy or rent) and
 * budget must fit. Area and type are typed freely by visitors, so they are
 * compared loosely and only rank the result; at least one of them must fit.
 */
class RequestMatcher
{
    /** Prices are negotiable: a little over budget is still worth showing. */
    private const BUDGET_STRETCH = 1.10;
    private const AREA_TOLERANCE = 0.90;
    private const LIMIT = 10;
    private const WEIGHTS = ['location' => 4, 'type' => 3, 'rooms' => 2, 'area' => 1];

    /** @return Collection<int, array<string, mixed>> */
    public static function propertiesFor(NeedRequest $need): Collection
    {
        $properties = Property::with(['category', 'location', 'propertyType', 'images'])
            ->inCategory($need->listing_type)
            ->where('status', 'available')
            ->where('price', '<=', $need->budget * self::BUDGET_STRETCH)
            ->get();

        return self::rank($properties, fn (Property $property) => self::fits($need, $property));
    }

    /** @return Collection<int, array<string, mixed>> */
    public static function requestsFor(Property $property): Collection
    {
        $listingType = self::listingType($property);
        if ($listingType === null || $property->status !== 'available') {
            return collect();
        }

        $needs = NeedRequest::open()
            ->where('listing_type', $listingType)
            ->where('budget', '>=', $property->price / self::BUDGET_STRETCH)
            ->get();

        return self::rank($needs, fn (NeedRequest $need) => self::fits($need, $property));
    }

    private static function listingType(Property $property): ?string
    {
        foreach (['rent', 'buy'] as $type) {
            if (Property::whereKey($property->id)->inCategory($type)->exists()) {
                return $type;
            }
        }

        return null;
    }

    /** @return array<string, bool> what suits the customer; a wish they left empty always does */
    private static function fits(NeedRequest $need, Property $property): array
    {
        return [
            'location' => self::sameWords($need->location, $property->location?->name),
            'type' => self::sameWords($need->property_type, $property->propertyType?->name),
            'rooms' => ! $need->rooms || $property->rooms >= $need->rooms,
            'area' => ! $need->area || $property->area >= $need->area * self::AREA_TOLERANCE,
        ];
    }

    private static function rank(Collection $items, callable $fits): Collection
    {
        return $items
            ->map(function ($item) use ($fits) {
                $matched = array_keys(array_filter($fits($item)));

                return $item->toArray() + [
                    'matched' => $matched,
                    'score' => array_sum(array_intersect_key(self::WEIGHTS, array_flip($matched))),
                ];
            })
            ->filter(fn (array $item) => array_intersect(['location', 'type'], $item['matched']) !== [])
            ->sortByDesc('score')
            ->take(self::LIMIT)
            ->values();
    }

    /** "شقه" and "شقة مفروشة" are the same wish: one text holds all words of the other. */
    private static function sameWords(?string $a, ?string $b): bool
    {
        [$first, $second] = [self::words($a), self::words($b)];

        return $first !== [] && $second !== []
            && (array_diff($first, $second) === [] || array_diff($second, $first) === []);
    }

    /** @return array<int, string> words without the spelling differences people type */
    private static function words(?string $text): array
    {
        $text = mb_strtolower((string) $text);
        $text = preg_replace('/[\x{064B}-\x{0652}\x{0640}]/u', '', $text);
        $text = strtr($text, ['أ' => 'ا', 'إ' => 'ا', 'آ' => 'ا', 'ة' => 'ه', 'ى' => 'ي']);
        $words = preg_split('/[^\p{L}\p{N}]+/u', $text, -1, PREG_SPLIT_NO_EMPTY);

        return array_map(fn (string $word) => preg_replace('/^ال(?=\p{L}{2})/u', '', $word), $words);
    }
}
