<?php

echo "Testing user login...\n";

$email = '24je0931@iitism.ac.in';
$password = 'Vishal@931';

$user = \App\Models\User::where('email', $email)->first();

if (!$user) {
    echo "Result: USER_NOT_FOUND\n";
    exit;
}

if (\Illuminate\Support\Facades\Hash::check($password, $user->password)) {
    echo "Result: SUCCESS\n";
    echo "User Role: " . $user->role . "\n";
} else {
    echo "Result: WRONG_PASSWORD\n";
}
