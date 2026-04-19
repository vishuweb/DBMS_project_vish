<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    /**
     * Single CDC admin account (use Admin portal on homepage, not recruiter /login).
     */
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@iitism.ac.in'],
            [
                'name' => 'CDC Administrator',
                'password' => Hash::make('Admin123$'),
                'role' => 'admin',
                'email_verified_at' => now(),
            ]
        );
    }
}
