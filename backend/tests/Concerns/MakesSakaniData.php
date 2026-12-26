<?php

namespace Tests\Concerns;

use App\Models\Category;
use App\Models\Location;
use App\Models\Property;
use App\Models\PropertyType;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

trait MakesSakaniData
{
    protected function makeAdmin(string $username = 'admin', string $password = 'secret-pass-123', string $role = 'admin'): User
    {
        return User::forceCreate([
            'username' => $username,
            'password' => Hash::make($password),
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
