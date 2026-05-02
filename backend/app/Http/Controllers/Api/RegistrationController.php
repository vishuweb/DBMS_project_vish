<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Models\CompanyContact;
use App\Models\EmailVerificationOtp;
use App\Models\RegistrationDraft;
use App\Models\User;
use App\Services\GlobalMailService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class RegistrationController extends Controller
{

    public function sendOtp(Request $request, GlobalMailService $mailService)
    {
        $validated = $request->validate([
            'email' => 'required|email',
        ]);

        $existingUser = User::where('email', $validated['email'])->first();

        if ($existingUser) {
            return response()->json([
                'message' => 'Account already exists with this email.',
            ], 422);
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
            'Your JNF Portal OTP',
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
                'message' => 'Email already verified.',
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

        $draft = RegistrationDraft::updateOrCreate(
            ['email' => $validated['email']],
            [
                'current_step' => 1,
                'email_verified' => true,
                'form_data' => [],
                'expires_at' => now()->addDays(7),
            ]
        );

        return response()->json([
            'message' => 'Email verified successfully.',
            'draft_id' => $draft->id,
        ]);
    }

    public function saveDraft(Request $request)
    {
        $validated = $request->validate([
            'draft_id' => 'nullable',
            'email' => 'required|email',
            'current_step' => 'required|integer|min:0|max:4',
            'form_data' => 'nullable|array',
            'email_verified' => 'required|boolean',
        ]);

        $draft = RegistrationDraft::updateOrCreate(
            ['email' => $validated['email']],
            [
                'current_step' => $validated['current_step'],
                'email_verified' => $validated['email_verified'],
                'form_data' => $validated['form_data'] ?? [],
                'expires_at' => now()->addDays(7),
            ]
        );

        return response()->json([
            'message' => 'Draft saved successfully.',
            'draft_id' => $draft->id,
        ]);
    }

    public function getDraft(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
        ]);

        $draft = RegistrationDraft::where('email', $validated['email'])->first();

        return response()->json([
            'draft' => $draft,
        ]);
    }

    public function submit(Request $request, GlobalMailService $mailService)
    {
        $validated = $request->validate([
            'company_email' => 'required|email|unique:users,email',
            'email_verified' => 'required',
            'recruiter_name' => 'required|string|max:255',
            'recruiter_designation' => 'required|string|max:255',
            'recruiter_phone' => ['required', 'regex:/^\+\d{1,4}\s?\d{6,14}$/'],
            'recruiter_alt_phone' => ['nullable', 'regex:/^\+\d{1,4}\s?\d{6,14}$/'],
            'password' => [
                'required',
                'string',
                'min:8',
                'regex:/^(?=.*[A-Za-z])(?=.*\d).+$/',
                'confirmed',
            ],

            'company_name' => 'required|string|max:255',
            'website' => 'required|string|max:255',
            'postal_address' => 'required|string',
            'employee_count' => 'required|string|max:255',
            'sector' => 'required|string|max:255',
            'company_type' => 'required|string|max:255',
            'date_of_establishment' => 'nullable|date',
            'annual_turnover' => 'nullable|string|max:255',
            'linkedin_url' => 'nullable|string|max:255',
            'industry_tags' => 'nullable|string',
            'hq_country' => 'nullable|string|max:255',
            'hq_city' => 'nullable|string|max:255',
            'nature_of_business' => 'nullable|string',
            'about_company' => 'required|string',
            'logo' => 'nullable|image|max:2048',

            'head_ta_name' => 'required|string|max:255',
            'head_ta_designation' => 'required|string|max:255',
            'head_ta_email' => 'required|email|max:255',
            'head_ta_phone' => ['required', 'regex:/^\+\d{1,4}\s?\d{6,14}$/'],
            'head_ta_landline' => 'nullable|string|max:20',

            'poc1_name' => 'required|string|max:255',
            'poc1_designation' => 'required|string|max:255',
            'poc1_email' => 'required|email|max:255',
            'poc1_phone' => ['required', 'regex:/^\+\d{1,4}\s?\d{6,14}$/'],
            'poc1_landline' => 'nullable|string|max:20',

            'poc2_name' => 'nullable|string|max:255',
            'poc2_designation' => 'nullable|string|max:255',
            'poc2_email' => 'nullable|email|max:255',
            'poc2_phone' => ['nullable', 'regex:/^\+\d{1,4}\s?\d{6,14}$/'],
            'poc2_landline' => 'nullable|string|max:20',
        ]);

        $otpRow = EmailVerificationOtp::where('email', $validated['company_email'])
            ->whereNotNull('verified_at')
            ->latest()
            ->first();

        if (!$otpRow) {
            return response()->json([
                'message' => 'Email is not verified.',
            ], 422);
        }

        DB::beginTransaction();

        try {
            $logoPath = null;

            if ($request->hasFile('logo')) {
                $logoPath = $request->file('logo')->store('company-logos', 'public');
            }

            $user = User::create([
                'name' => $validated['recruiter_name'],
                'email' => $validated['company_email'],
                'password' => Hash::make($validated['password']),
                'role' => 'recruiter',
                'designation' => $validated['recruiter_designation'],
                'phone' => $validated['recruiter_phone'],
                'alt_phone' => $validated['recruiter_alt_phone'] ?? null,
                'email_verified_at' => now(),
            ]);

            $company = Company::create([
                'user_id' => $user->id,
                'company_name' => $validated['company_name'],
                'logo_path' => $logoPath,
                'website' => $validated['website'],
                'industry' => $validated['sector'],
                'company_type' => $validated['company_type'],
                'about_company' => $validated['about_company'],
                'headquarters_address' => $validated['postal_address'],
                'official_email' => $validated['company_email'],
                'official_phone' => $validated['recruiter_phone'],
                'employee_count' => $validated['employee_count'],
                'date_of_establishment' => $validated['date_of_establishment'] ?? null,
                'annual_turnover' => $validated['annual_turnover'] ?? null,
                'linkedin_url' => $validated['linkedin_url'] ?? null,
                'industry_tags' => ($validated['industry_tags'] ?? null)
                    ? array_map('trim', explode(',', $validated['industry_tags']))
                    : null,
                'hq_country' => $validated['hq_country'] ?? null,
                'hq_city' => $validated['hq_city'] ?? null,
                'nature_of_business' => $validated['nature_of_business'] ?? null,
            ]);

            CompanyContact::create([
                'company_id' => $company->id,
                'contact_name' => $validated['head_ta_name'],
                'designation' => $validated['head_ta_designation'],
                'email' => $validated['head_ta_email'],
                'phone' => $validated['head_ta_phone'],
                'landline' => $validated['head_ta_landline'] ?? null,
                'contact_type' => 'head_talent_acquisition',
                'is_primary' => false,
            ]);

            CompanyContact::create([
                'company_id' => $company->id,
                'contact_name' => $validated['poc1_name'],
                'designation' => $validated['poc1_designation'],
                'email' => $validated['poc1_email'],
                'phone' => $validated['poc1_phone'],
                'landline' => $validated['poc1_landline'] ?? null,
                'contact_type' => 'primary_poc',
                'is_primary' => true,
            ]);

            if (!empty($validated['poc2_name']) || !empty($validated['poc2_email'])) {
                CompanyContact::create([
                    'company_id' => $company->id,
                    'contact_name' => $validated['poc2_name'] ?? '',
                    'designation' => $validated['poc2_designation'] ?? '',
                    'email' => $validated['poc2_email'] ?? '',
                    'phone' => $validated['poc2_phone'] ?? '',
                    'landline' => $validated['poc2_landline'] ?? null,
                    'contact_type' => 'secondary_poc',
                    'is_primary' => false,
                ]);
            }

            RegistrationDraft::where('email', $validated['company_email'])->delete();
            EmailVerificationOtp::where('email', $validated['company_email'])->delete();

            DB::commit();

            $mailService->send(
                $validated['company_email'],
                'Registration Successful',
                "Your recruiter registration has been completed successfully."
            );

            // Auto-login: load company and return user context
            $user->load('company');

            return response()->json([
                'message' => 'Registration successful',
                'user'    => array_merge($user->toArray(), [
                    'company_id'   => $user->company?->id,
                    'company_name' => $user->company?->company_name,
                ]),
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();

            return response()->json([
                'message' => 'Registration failed',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
