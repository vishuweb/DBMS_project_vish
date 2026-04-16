<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\User;
use Illuminate\Support\Facades\Hash;

$existing = User::where('email', 'admin@iitism.ac.in')->first();
if ($existing) {
    echo "Admin user already exists (ID: {$existing->id})\n";
    // Force reset credentials just to be safe
    $existing->update([
        'password' => Hash::make('Admin123$'),
        'role' => 'admin'
    ]);
    echo "Password and role forcefully updated to default admin credentials.\n";
} else {
    $user = User::create([
        'name'        => 'System Admin',
        'email'       => 'admin@iitism.ac.in',
        'password'    => Hash::make('Admin123$'),
        'role'        => 'admin',
        'designation' => 'Administrator',
        'phone'       => '1234567890',
        'email_verified_at' => now(),
    ]);

    echo "✓ Admin user created (ID: {$user->id})\n";
}

echo "\nLogin credentials:\n";
echo "  Email:    admin@iitism.ac.in\n";
echo "  Password: Admin123$\n";
