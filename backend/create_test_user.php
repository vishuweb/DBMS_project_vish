<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\User;
use App\Models\Company;
use Illuminate\Support\Facades\Hash;

// Check if test user already exists
$existing = User::where('email', 'test@company.com')->first();
if ($existing) {
    echo "Test user already exists (ID: {$existing->id})\n";
} else {
    $user = User::create([
        'name'        => 'Test Recruiter',
        'email'       => 'test@company.com',
        'password'    => Hash::make('password123'),
        'role'        => 'recruiter',
        'designation' => 'HR Manager',
        'phone'       => '9876543210',
        'email_verified_at' => now(),
    ]);

    $company = Company::create([
        'user_id'              => $user->id,
        'company_name'         => 'Test Corp Pvt Ltd',
        'website'              => 'https://testcorp.com',
        'industry'             => 'Technology',
        'company_type'         => 'Private',
        'about_company'        => 'A test company for portal demo purposes.',
        'headquarters_address' => '123 Tech Park, Dhanbad',
        'official_email'       => 'test@company.com',
        'official_phone'       => '9876543210',
        'employee_count'       => '100-500',
    ]);

    echo "✓ Test user created (ID: {$user->id})\n";
    echo "✓ Test company created (ID: {$company->id})\n";
    echo "\nLogin credentials:\n";
    echo "  Email:    test@company.com\n";
    echo "  Password: password123\n";
}
