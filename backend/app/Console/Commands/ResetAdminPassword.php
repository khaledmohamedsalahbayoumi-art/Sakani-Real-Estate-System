<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Support\SecurityLog;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

/**
 * Reset a dashboard user's password from the terminal (for a forgotten password).
 * The password is typed hidden and never echoed or logged.
 */
class ResetAdminPassword extends Command
{
    private const MIN_LENGTH = 10;

    protected $signature = 'admin:reset-password {username? : The username to reset}';

    protected $description = 'Reset a dashboard user\'s password (input is hidden)';

    public function handle(): int
    {
        $usernames = User::orderBy('id')->pluck('username')->all();

        if ($usernames === []) {
            $this->error('No users found. Run: php artisan db:seed --class=AdminSeeder');
            return self::FAILURE;
        }

        $username = $this->argument('username')
            ?? $this->choice('Which user?', $usernames, 0);

        $user = User::where('username', $username)->first();

        if (!$user) {
            $this->error("User \"{$username}\" not found. Existing users: " . implode(', ', $usernames));
            return self::FAILURE;
        }

        $password = (string) $this->secret('New password (min ' . self::MIN_LENGTH . ' characters)');

        if (mb_strlen($password) < self::MIN_LENGTH) {
            $this->error('Password is too short — nothing changed.');
            return self::FAILURE;
        }

        if ($password !== (string) $this->secret('Repeat the password')) {
            $this->error('Passwords do not match — nothing changed.');
            return self::FAILURE;
        }

        $user->update(['password' => Hash::make($password)]);
        $user->tokens()->delete();
        SecurityLog::record('password.reset_cli', $user);

        $this->info("Password for \"{$user->username}\" was reset. All existing sessions were signed out.");

        return self::SUCCESS;
    }
}
