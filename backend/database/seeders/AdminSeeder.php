<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AdminSeeder extends Seeder
{
    /**
     * Create the first admin account.
     *
     * The password comes from ADMIN_SEED_PASSWORD in .env. When it is empty a
     * random one is generated and printed once, so no install ever ships with
     * a known default password.
     */
    public function run(): void
    {
        if (User::where('username', 'admin')->exists()) {
            $this->command?->info('Admin user already exists — skipped.');
            return;
        }

        $password = (string) env('ADMIN_SEED_PASSWORD', '');
        $generated = $password === '';

        if ($generated) {
            $password = Str::password(16, symbols: false);
        }

        User::create([
            'username' => 'admin',
            'password' => Hash::make($password),
            'role' => 'admin',
        ]);

        if ($generated) {
            $this->command?->warn("Admin created — username: admin, password: {$password}");
            $this->command?->warn('Save it now and change it from the dashboard; it will not be shown again.');
        }
    }
}
