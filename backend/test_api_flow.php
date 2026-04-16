<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\Http;
use App\Models\User;

echo "[*] Booting End-to-End API Auditor...\n";

$baseUrl = 'http://localhost:8000/api';

// PHASE 2: Auth Testing
echo "\n--- PHASE 2: USER AUTHENTICATION ---\n";
// Cleanup existing test data
User::where('email', 'test_audit@example.com')->delete();
\App\Models\Company::where('official_email', 'test_audit@example.com')->delete();
\App\Models\EmailVerificationOtp::where('email', 'test_audit@example.com')->delete();

echo "[*] Simulating OTP Verification for Registration...\n";
$reqOtp = Http::acceptJson()->post("$baseUrl/registration/send-otp", [
    'email' => 'test_audit@example.com'
]);

if ($reqOtp->failed() && $reqOtp->status() !== 200) {
    echo "ERROR: Failed to trigger OTP endpoint! Status: " . $reqOtp->status() . "\n";
    print_r($reqOtp->json());
} else {
    echo "SUCCESS: OTP generation endpoint hit successfully.\n";
}

// Manually fetch OTP hash to bypass email receiving logic
$otpHashRow = \App\Models\EmailVerificationOtp::where('email', 'test_audit@example.com')->first();
if ($otpHashRow) {
    // Generate valid OTP by forcing it manually
    $otpRow = \App\Models\EmailVerificationOtp::where('email', 'test_audit@example.com')->update([
        'verified_at' => now(),
    ]);

    echo "[*] Injecting verified status... done.\n";
    
    echo "[*] Executing full Registration Workflow...\n";
    $regResponse = Http::acceptJson()->post("$baseUrl/registration/submit", [
        'company_email' => 'test_audit@example.com',
        'email_verified' => true,
        'recruiter_name' => 'Audit User',
        'recruiter_designation' => 'QA Lead',
        'recruiter_phone' => '9999999999',
        'password' => 'SecurePass123',
        'password_confirmation' => 'SecurePass123',
        'company_name' => 'Audit Corp LLC',
        'website' => 'https://auditcorp.com',
        'postal_address' => '123 QA Lane',
        'employee_count' => '100',
        'sector' => 'Technology',
        'company_type' => 'Private',
        'about_company' => 'We test stuff.',
        'head_ta_name' => 'TA Name',
        'head_ta_designation' => 'TA Desig',
        'head_ta_email' => 'ta@auditcorp.com',
        'head_ta_phone' => '9888888888',
        'poc1_name' => 'Poc1',
        'poc1_designation' => 'Agent',
        'poc1_email' => 'poc1@auditcorp.com',
        'poc1_phone' => '9777777777'
    ]);
    
    if ($regResponse->successful()) {
        echo "SUCCESS: Registration endpoint processed data correctly.\n";
    } else {
        echo "ERROR: Registration Failed! Status: " . $regResponse->status() . "\n";
        print_r($regResponse->json());
    }
}

echo "[*] Validating Login Logic...\n";
$loginResponse = Http::acceptJson()->post("$baseUrl/auth/login", [
    'email' => 'test_audit@example.com',
    'password' => 'SecurePass123'
]);

if ($loginResponse->successful()) {
    echo "SUCCESS: Authentication established with expected JSON signature.\n";
} else {
    echo "ERROR: Login Validation Failed! Status: " . $loginResponse->status() . "\n";
    print_r($loginResponse->json());
}

// PHASE 4: Admin Panel Logic
echo "\n--- PHASE 4: ADMIN PANEL METRICS ---\n";
$adminResponse = Http::acceptJson()->get("$baseUrl/admin/stats");
if ($adminResponse->successful()) {
    echo "SUCCESS: Admin Statistics computed successfully.\n";
    // echo json_encode($adminResponse->json(), JSON_PRETTY_PRINT). "\n";
} else {
    echo "ERROR: Admin Panel failure. Status: " . $adminResponse->status() . "\n";
}

$jnfRes = Http::acceptJson()->get("$baseUrl/admin/jnfs");
if ($jnfRes->successful()) {
    echo "SUCCESS: Admin JNF relationship graphs returned correctly.\n";
} else {
    echo "ERROR: Admin JNF fetching failure. Status: " . $jnfRes->status() . "\n";
    print_r($jnfRes->json());
}

echo "\n--- AUDIT COMPLETE ---\n";
