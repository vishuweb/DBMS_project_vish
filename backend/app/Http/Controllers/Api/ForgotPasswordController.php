<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EmailVerificationOtp;
use App\Models\User;
use App\Services\GlobalMailService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class ForgotPasswordController extends Controller
{
    public function sendOtp(Request $request, GlobalMailService $mailService)
    {
        $validated = $request->validate([
            'email' => 'required|email',
        ]);

        $user = User::where('email', $validated['email'])->first();

        if (!$user) {
            return response()->json([
                'message' => 'No account found with this email.',
            ], 404);
        }

        $otp = (string) random_int(100000, 999999);

        EmailVerificationOtp::where('email', $validated['email'])->delete();

        EmailVerificationOtp::create([
            'email' => $validated['email'],
            'otp_hash' => Hash::make($otp),
            'expires_at' => now()->addMinutes(5),
            'attempts' => 0,
        ]);

        $mailService->send(
            $validated['email'],
            'Your Password Reset OTP',
            "Your OTP is {$otp}. It expires in 5 minutes."
        );

        return response()->json([
            'message' => 'OTP sent successfully to your email.',
        ]);
    }

    public function verifyOtp(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'otp' => 'required|string',
        ]);

        $otpRow = EmailVerificationOtp::where('email', $validated['email'])
            ->latest()
            ->first();

        if (!$otpRow) {
            return response()->json([
                'message' => 'OTP not found. Please request a new OTP.',
            ], 422);
        }

        if ($otpRow->verified_at) {
            return response()->json([
                'message' => 'OTP already verified.',
            ]);
        }

        if (now()->greaterThan($otpRow->expires_at)) {
            return response()->json([
                'message' => 'OTP has expired. Please request a new OTP.',
            ], 422);
        }

        if (!Hash::check($validated['otp'], $otpRow->otp_hash)) {
            $otpRow->increment('attempts');

            return response()->json([
                'message' => 'Invalid OTP.',
            ], 422);
        }

        $otpRow->update([
            'verified_at' => now(),
        ]);

        return response()->json([
            'message' => 'OTP verified successfully.',
        ]);
    }

    public function resetPassword(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'password' => 'required|min:8|confirmed',
        ]);

        $otpRow = EmailVerificationOtp::where('email', $validated['email'])
            ->whereNotNull('verified_at')
            ->latest()
            ->first();

        if (!$otpRow) {
            return response()->json([
                'message' => 'OTP verification required.',
            ], 422);
        }

        if (now()->greaterThan($otpRow->expires_at)) {
            return response()->json([
                'message' => 'OTP has expired. Please request a new OTP.',
            ], 422);
        }

        $user = User::where('email', $validated['email'])->first();

        if (!$user) {
            return response()->json([
                'message' => 'User not found.',
            ], 404);
        }

        $user->update([
            'password' => Hash::make($validated['password']),
        ]);

        EmailVerificationOtp::where('email', $validated['email'])->delete();

        return response()->json([
            'message' => 'Password reset successfully.',
        ]);
    }
}