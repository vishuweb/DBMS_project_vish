<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\EmailOtpService;
use App\Services\GlobalMailService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ForgotPasswordController extends Controller
{
    public function __construct(private EmailOtpService $otps) {}

    /** The answer is the same whether or not the account exists. */
    public function sendOtp(Request $request, GlobalMailService $mailService): JsonResponse
    {
        $validated = $request->validate(['email' => 'required|email']);

        $user = User::whereEmail($validated['email'])->first();
        if ($user) {
            $code = $this->otps->issue($user->email, EmailOtpService::PASSWORD_RESET);
            $mailService->send(
                $user->email,
                'Your Password Reset OTP',
                "Your OTP is {$code}. It expires in 5 minutes."
            );
        }

        return response()->json([
            'message' => 'If an account uses this email, an OTP has been sent to it.',
        ]);
    }

    public function verifyOtp(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'otp' => 'required|string',
        ]);

        $proof = $this->otps->verify($validated['email'], EmailOtpService::PASSWORD_RESET, $validated['otp']);
        if (! $proof) {
            return response()->json(['message' => 'Invalid or expired OTP. Request a new one if this keeps happening.'], 422);
        }

        return response()->json([
            'message' => 'OTP verified successfully.',
            'verification_token' => $proof,
        ]);
    }

    public function resetPassword(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'verification_token' => 'required|string',
            'password' => ['required', 'string', 'min:8', 'regex:/^(?=.*[A-Za-z])(?=.*\d).+$/', 'confirmed'],
        ]);

        $reset = DB::transaction(function () use ($validated) {
            if (! $this->otps->consumeProof($validated['email'], EmailOtpService::PASSWORD_RESET, $validated['verification_token'])) {
                return false;
            }

            $user = User::whereEmail($validated['email'])->firstOrFail();
            $user->update(['password' => $validated['password']]);
            // Sign out everywhere, in case the old password was stolen.
            $user->tokens()->delete();

            return true;
        });

        if (! $reset) {
            return response()->json(['message' => 'Your verification has expired. Please request a new OTP.'], 422);
        }

        return response()->json(['message' => 'Password reset successfully.']);
    }
}
