<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Models\CompanyContact;
use App\Models\RegistrationDraft;
use App\Models\User;
use App\Services\EmailOtpService;
use App\Services\GlobalMailService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RegistrationController extends Controller
{
    private const DRAFT_DAYS = 7;

    public function __construct(private EmailOtpService $otps) {}

    /** The answer is the same whether or not the email is already registered. */
    public function sendOtp(Request $request, GlobalMailService $mailService): JsonResponse
    {
        $validated = $request->validate(['email' => 'required|email']);
        $email = EmailOtpService::normalizeEmail($validated['email']);

        if (User::whereEmail($email)->exists()) {
            $mailService->send(
                $email,
                'You already have an account',
                'Someone tried to register on the CDC portal with this email, but it already has an account. '
                    .'Please sign in, or use "Forgot password" if you cannot.'
            );
        } else {
            $code = $this->otps->issue($email, EmailOtpService::REGISTRATION);
            $mailService->send($email, 'Your JNF Portal OTP', "Your OTP is {$code}. It expires in 5 minutes.");
        }

        return response()->json(['message' => 'We have sent an email to this address. Please check your inbox.']);
    }

    /** Returns the proof token needed for the next steps, and any saved draft. */
    public function verifyOtp(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'otp' => 'required|string',
        ]);

        $proof = $this->otps->verify($validated['email'], EmailOtpService::REGISTRATION, $validated['otp']);
        if (! $proof) {
            return response()->json(['message' => 'Invalid or expired OTP. Request a new one if this keeps happening.'], 422);
        }

        $email = EmailOtpService::normalizeEmail($validated['email']);
        RegistrationDraft::where('email', $email)->where('expires_at', '<=', now())->delete();
        $draft = RegistrationDraft::firstOrCreate(['email' => $email], [
            'current_step' => 1,
            'email_verified' => true,
            'form_data' => [],
            'expires_at' => now()->addDays(self::DRAFT_DAYS),
        ]);

        return response()->json([
            'message' => 'Email verified successfully.',
            'verification_token' => $proof,
            'draft' => $draft->only(['id', 'current_step', 'form_data']),
        ]);
    }

    public function saveDraft(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'verification_token' => 'required|string',
            'current_step' => 'required|integer|min:0|max:4',
            'form_data' => 'nullable|array',
        ]);

        if (! $this->otps->hasProof($validated['email'], EmailOtpService::REGISTRATION, $validated['verification_token'])) {
            return $this->notVerified();
        }

        $draft = RegistrationDraft::updateOrCreate(
            ['email' => EmailOtpService::normalizeEmail($validated['email'])],
            [
                'current_step' => $validated['current_step'],
                'email_verified' => true,
                'form_data' => RegistrationDraft::withoutSecrets($validated['form_data'] ?? []),
                'expires_at' => now()->addDays(self::DRAFT_DAYS),
            ]
        );

        return response()->json([
            'message' => 'Draft saved successfully.',
            'draft_id' => $draft->id,
        ]);
    }

    private function notVerified(): JsonResponse
    {
        return response()->json(['message' => 'Please verify your email with an OTP first.'], 422);
    }

    public function submit(Request $request, GlobalMailService $mailService): JsonResponse
    {
        // Check the proof first, so validation errors never reveal who has an account.
        $identity = $request->validate([
            'company_email' => 'required|email',
            'verification_token' => 'required|string',
        ]);
        $email = EmailOtpService::normalizeEmail($identity['company_email']);
        $proof = $identity['verification_token'];
        if (! $this->otps->hasProof($email, EmailOtpService::REGISTRATION, $proof)) {
            return $this->notVerified();
        }
        $request->merge(['company_email' => $email]);

        $validated = $request->validate([
            'company_email' => 'required|email|unique:users,email',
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

        DB::beginTransaction();

        try {
            if (! $this->otps->consumeProof($email, EmailOtpService::REGISTRATION, $proof)) {
                DB::rollBack();

                return $this->notVerified();
            }

            $logoPath = null;

            if ($request->hasFile('logo')) {
                $logoPath = $request->file('logo')->store('company-logos', 'public');
            }

            $user = new User([
                'name' => $validated['recruiter_name'],
                'email' => $validated['company_email'],
                'password' => $validated['password'],
                'designation' => $validated['recruiter_designation'],
                'phone' => $validated['recruiter_phone'],
                'alt_phone' => $validated['recruiter_alt_phone'] ?? null,
            ]);
            // Not mass assignable on purpose: a request must never set these.
            $user->forceFill(['role' => 'recruiter', 'email_verified_at' => now()])->save();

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

            DB::commit();
        } catch (\Throwable $e) {
            DB::rollBack();
            report($e);

            return response()->json(['message' => 'Registration failed. Please try again.'], 500);
        }

        // The account exists now, so a mail failure must not look like a failed registration.
        rescue(fn () => $mailService->send(
            $email,
            'Registration Successful',
            'Your recruiter registration has been completed successfully.'
        ));

        // Sign the new recruiter in.
        $user->load('company');

        return response()->json([
            'message' => 'Registration successful',
            'token'   => $user->createToken('spa-login')->plainTextToken,
            'user'    => array_merge($user->toArray(), [
                'company_id'   => $user->company?->id,
                'company_name' => $user->company?->company_name,
            ]),
        ], 201);
    }
}
