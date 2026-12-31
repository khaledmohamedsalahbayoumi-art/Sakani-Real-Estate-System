<?php

namespace Tests\Concerns;

use App\Models\Category;
use App\Models\Location;
use App\Models\Property;
use App\Models\PropertyType;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

trait MakesSakaniData
{
    /** @var array<string, string> */
    private static array $passwords = [];

    /** A random password that stays the same for its name, so none is written in the code. */
    protected static function password(string $name = 'current', int $length = 16): string
    {
        return self::$passwords[$name] ??= Str::random($length);
    }

    protected function makeAdmin(string $username = 'admin', ?string $password = null, string $role = 'admin'): User
    {
        return User::forceCreate([
            'username' => $username,
            'password' => Hash::make($password ?? self::password()),
            'role' => $role,
        ]);
    }

    /** @param array<string, mixed> $overrides */
    protected function makeProperty(array $overrides = []): Property
    {
        $category = Category::forceCreate(['name' => 'إيجار', 'slug' => 'rent-'.uniqid()]);
        $type = PropertyType::forceCreate(['category_id' => $category->id, 'name' => 'شقة']);
        $location = Location::forceCreate(['name' => 'دمياط الجديدة']);

        return Property::forceCreate(array_merge([
            'title' => 'شقة تجربة',
            'description' => 'وصف',
            'price' => 5000,
            'category_id' => $category->id,
            'property_type_id' => $type->id,
            'location_id' => $location->id,
            'area' => 120,
            'rooms' => 3,
            'bathrooms' => 1,
            'status' => 'available',
        ], $overrides));
    }
}
