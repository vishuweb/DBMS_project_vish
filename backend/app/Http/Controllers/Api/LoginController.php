<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;

class LoginController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
            /** recruiter = company portal (/login); admin = admin portal (home → Admin) */
            'portal' => 'required|in:recruiter,admin',
        ]);

        $email = strtolower(trim((string) $request->email));
        $portal = $request->input('portal');

        $user = User::query()
            ->whereRaw('LOWER(email) = ?', [$email])
            ->first();

        if (!$user) {
            return response()->json([
                'message' => 'No account found for this email.',
            ], 404);
        }

        if (!Hash::check($request->password, $user->getAuthPassword())) {
            return response()->json([
                'message' => 'Incorrect password.',
            ], 401);
        }

        // Enforce separate login surfaces: admins cannot use recruiter login, recruiters cannot use admin login.
        if ($portal === 'admin' && $user->role !== 'admin') {
            return response()->json([
                'message' => 'This account is not an administrator. Use recruiter login from the portal.',
            ], 403);
        }

        if ($portal === 'recruiter' && $user->role === 'admin') {
            return response()->json([
                'message' => 'Administrator accounts must sign in via Admin on the homepage (not recruiter login).',
            ], 403);
        }

        $user->load('company');

        // Revoke existing tokens for this user to enforce single-session
        $user->tokens()->delete();

        $token = $user->createToken('spa-login')->plainTextToken;

        return response()->json([
            'message' => 'Login successful',
            'token'   => $token,
            'user'    => array_merge($user->toArray(), [
                'company_id'   => $user->company?->id,
                'company_name' => $user->company?->company_name,
            ]),
        ], 200);
    }

    /**
     * Revoke the current user's access token(s) and end the session.
     */
    public function logout(Request $request): JsonResponse
    {
        // Revoke all tokens for this user
        $request->user()->tokens()->delete();

        return response()->json([
            'message' => 'Logged out successfully.',
        ]);
    }

    /**
     * Return the currently authenticated user.
     * Used by the frontend to validate the token on page load.
     */
    public function user(Request $request): JsonResponse
    {
        $user = $request->user();
        $user->load('company');

        return response()->json([
            'user' => array_merge($user->toArray(), [
                'company_id'   => $user->company?->id,
                'company_name' => $user->company?->company_name,
            ]),
        ]);
    }
}