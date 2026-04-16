<?php

$email = '24je0931@iitism.ac.in';
$password = 'Vishal@931';

$user = \App\Models\User::where('email', $email)->first();

if (!$user) {
    echo "Creating user...\n";
    $user = \App\Models\User::create([
        'name' => 'Vishal',
        'email' => $email,
        'password' => \Illuminate\Support\Facades\Hash::make($password),
        'role' => 'admin', // I'll set admin by default so they can test everything
        'email_verified_at' => now(),
    ]);
    echo "Created user successfully!\n";
} else {
    echo "User already exists. Updating password...\n";
    $user->update([
        'password' => \Illuminate\Support\Facades\Hash::make($password),
        'role' => 'admin',
    ]);
    echo "Updated user successfully!\n";
}
