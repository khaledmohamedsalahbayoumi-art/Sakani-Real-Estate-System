<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Location;
use App\Models\Category;
use App\Models\PropertyType;
use App\Models\Amenity;
use App\Models\Property;
use App\Models\PropertyImage;
use App\Models\Setting;

class InitialDataSeeder extends Seeder
{
    public function run(): void
    {
        // 1. الأماكن (Locations)
        $locations = [
            'دمياط الجديدة',
            'رأس البر',
            'مدينة دمياط',
            'كفر سعد',
            'شطا',
        ];

        $locationModels = [];
        foreach ($locations as $loc) {
            $locationModels[$loc] = Location::firstOrCreate(['name' => $loc]);
        }

        // 2. الفئات (Categories)
        $rentCategory = Category::firstOrCreate(['slug' => 'rent'], ['name' => 'إيجار']);
        $buyCategory  = Category::firstOrCreate(['slug' => 'buy'], ['name' => 'شراء']);
        $sellCategory = Category::firstOrCreate(['slug' => 'sell'], ['name' => 'بيع']);

        // 3. أنواع العقارات (Property Types)
        $types = ['شقة سكنية', 'فيلا مستقلة', 'دوبلكس فاخر', 'شاليه مصيفي', 'محل تجاري', 'مكتب إداري'];
        $typeModels = [];
        foreach ($types as $t) {
            $typeModels[$t] = PropertyType::firstOrCreate(
                ['name' => $t],
                ['category_id' => $buyCategory->id]
            );
        }

        // 4. المميزات والخدمات (Amenities)
        $amenities = [
            'مصعد كهربائي',
            'أمن وحراسة 24/7',
            'موقف سيارات خاص',
            'شرفة بإطلالة مفتوحة',
            'غاز طبيعي',
            'تكييف مركزي',
            'عداد كهرباء كارت',
            'إنترنت فائق السرعة',
        ];

        $amenityModels = [];
        foreach ($amenities as $a) {
            $amenityModels[] = Amenity::firstOrCreate(['name' => $a]);
        }

        // 5. إعدادات الموقع الافتراضية (Settings)
        Setting::firstOrCreate(
            ['email' => 'contact@sakani.com'],
            [
                'site_name' => 'سكني العقارية',
                'phone'     => '01001234567',
                'whatsapp'  => '201001234567',
                'address'   => 'دمياط الجديدة - شارع الصعيدي - بجوار الكنيسة',
                'facebook'  => 'https://facebook.com',
                'instagram' => 'https://instagram.com',
                'about'     => 'شركة سكني العقارية الرائدة في البيع والشراء والإيجار داخل دمياط ودمياط الجديدة.',
            ]
        );

        // 6. عقارات تجريبية مميزة (Sample Properties)
        if (Property::count() === 0) {
            $prop1 = Property::create([
                'title'            => 'شقة فاخرة للبيع تطل على الحديقة الدولية',
                'description'      => 'شقة ممتازة بتشطيب ألترا لوكس، فيو مفتوح بحري بالكامل، قريبة من جميع الخدمات والمواصلات العامة بدمياط الجديدة.',
                'price'            => 1850000,
                'category_id'      => $buyCategory->id,
                'property_type_id' => $typeModels['شقة سكنية']->id,
                'location_id'      => $locationModels['دمياط الجديدة']->id,
                'area'             => 165,
                'rooms'            => 3,
                'bathrooms'        => 2,
                'floor'            => 3,
                'balconies'        => 2,
                'finishing'        => 'super_lux',
                'furnishing'       => 'unfurnished',
                'status'           => 'available',
                'featured'         => true,
            ]);
            $prop1->amenities()->sync([$amenityModels[0]->id, $amenityModels[1]->id, $amenityModels[2]->id, $amenityModels[3]->id]);

            PropertyImage::create([
                'property_id' => $prop1->id,
                'image_url'   => 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
                'image_public_id' => 'sample_prop_1',
            ]);

            $prop2 = Property::create([
                'title'            => 'فيلا مستقلة راقية بحمام سباحة وحديقة خاصة',
                'description'      => 'فيلا استثنائية لعشاق الخصوصية والهدوء بدمياط الجديدة، تصميم معماري حديث مع حديقة واسعة وموقف سيارات.',
                'price'            => 7500000,
                'category_id'      => $buyCategory->id,
                'property_type_id' => $typeModels['فيلا مستقلة']->id,
                'location_id'      => $locationModels['دمياط الجديدة']->id,
                'area'             => 420,
                'rooms'            => 5,
                'bathrooms'        => 4,
                'floor'            => 2,
                'balconies'        => 3,
                'finishing'        => 'super_lux',
                'furnishing'       => 'furnished',
                'status'           => 'available',
                'featured'         => true,
            ]);
            $prop2->amenities()->sync(array_column($amenityModels, 'id'));

            PropertyImage::create([
                'property_id' => $prop2->id,
                'image_url'   => 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80',
                'image_public_id' => 'sample_prop_2',
            ]);

            $prop3 = Property::create([
                'title'            => 'شاليه مفروش للإيجار السنوي أو الصيفي برأس البر',
                'description'      => 'شاليه مفروش بالكامل بأرقى مناطق رأس البر، خطوات من البحر ومنطقة اللسان، جاهز للسكن الفوري.',
                'price'            => 8500,
                'rent_duration'    => 'شهري',
                'category_id'      => $rentCategory->id,
                'property_type_id' => $typeModels['شاليه مصيفي']->id,
                'location_id'      => $locationModels['رأس البر']->id,
                'area'             => 95,
                'rooms'            => 2,
                'bathrooms'        => 1,
                'floor'            => 1,
                'balconies'        => 1,
                'finishing'        => 'lux',
                'furnishing'       => 'furnished',
                'status'           => 'available',
                'featured'         => true,
            ]);
            $prop3->amenities()->sync([$amenityModels[1]->id, $amenityModels[3]->id, $amenityModels[5]->id]);

            PropertyImage::create([
                'property_id' => $prop3->id,
                'image_url'   => 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
                'image_public_id' => 'sample_prop_3',
            ]);

            $prop4 = Property::create([
                'title'            => 'شقة للإيجار عائلية قريبة من الكليات والخدمات',
                'description'      => 'شقة واسعة ومريحة بدمياط الجديدة موقع حيوي جداً قريبة من السوق والجامعة.',
                'price'            => 5000,
                'rent_duration'    => 'شهري',
                'category_id'      => $rentCategory->id,
                'property_type_id' => $typeModels['شقة سكنية']->id,
                'location_id'      => $locationModels['دمياط الجديدة']->id,
                'area'             => 140,
                'rooms'            => 3,
                'bathrooms'        => 1,
                'floor'            => 2,
                'balconies'        => 1,
                'finishing'        => 'lux',
                'furnishing'       => 'unfurnished',
                'status'           => 'available',
                'featured'         => false,
            ]);
            $prop4->amenities()->sync([$amenityModels[0]->id, $amenityModels[4]->id]);

            PropertyImage::create([
                'property_id' => $prop4->id,
                'image_url'   => 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80',
                'image_public_id' => 'sample_prop_4',
            ]);
        }
    }
}
