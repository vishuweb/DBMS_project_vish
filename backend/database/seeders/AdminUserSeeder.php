<?php

namespace Database\Seeders;

use App\Models\User;
use App\Services\EmailOtpService;
use Illuminate\Database\Seeder;
use RuntimeException;

class AdminUserSeeder extends Seeder
{
    /**
     * Create the CDC administrator, who signs in through the Admin portal on
     * the homepage. An existing account keeps its password.
     */
    public function run(): void
    {
        $email = config('portal.admin.email');
        $password = config('portal.admin.password');
        if (! $email || strlen((string) $password) < 12) {
            throw new RuntimeException('Set ADMIN_EMAIL, and an ADMIN_PASSWORD of at least 12 characters, in .env first.');
        }

        $admin = User::whereEmail($email)->first() ?? new User(['password' => $password]);
        $admin->forceFill([
            'name' => 'CDC Administrator',
            'email' => EmailOtpService::normalizeEmail($email),
            'role' => 'admin',
            'email_verified_at' => now(),
        ])->save();
    }
}
