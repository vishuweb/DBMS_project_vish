<?php

namespace Tests\Feature;

use App\Mail\GenericPortalMail;
use App\Models\EmailVerificationOtp;
use App\Models\RegistrationDraft;
use App\Models\User;
use App\Services\EmailOtpService;
use Database\Seeders\AdminUserSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class AccountSecurityTest extends TestCase
{
    use RefreshDatabase;

    private const EMAIL = 'recruiter@example.com';

    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
    }

    private function issueCode(string $purpose, string $email = self::EMAIL): string
    {
        return app(EmailOtpService::class)->issue($email, $purpose);
    }

    private function wrongCode(string $code): string
    {
        return $code === '100000' ? '100001' : '100000';
    }

    private function registrationToken(string $email = self::EMAIL): string
    {
        return $this->postJson('/api/registration/verify-otp', [
            'email' => $email,
            'otp' => $this->issueCode(EmailOtpService::REGISTRATION, $email),
        ])->assertOk()->json('verification_token');
    }

    private function registrationForm(array $changes = []): array
    {
        return array_merge([
            'company_email' => self::EMAIL,
            'recruiter_name' => 'Asha Rao',
            'recruiter_designation' => 'HR Lead',
            'recruiter_phone' => '+91 9000000001',
            'password' => 'Recruiter123',
            'password_confirmation' => 'Recruiter123',
            'company_name' => 'Example Ltd',
            'website' => 'https://example.com',
            'postal_address' => '1 Example Road',
            'employee_count' => '50-100',
            'sector' => 'Software',
            'company_type' => 'Private',
            'about_company' => 'An example company.',
            'head_ta_name' => 'Ravi Das',
            'head_ta_designation' => 'Head of Hiring',
            'head_ta_email' => 'head@example.com',
            'head_ta_phone' => '+91 9000000002',
            'poc1_name' => 'Mira Sen',
            'poc1_designation' => 'Recruiter',
            'poc1_email' => 'poc@example.com',
            'poc1_phone' => '+91 9000000003',
        ], $changes);
    }

    public function test_a_code_stops_working_after_five_wrong_guesses(): void
    {
        $code = $this->issueCode(EmailOtpService::PASSWORD_RESET);
        $otps = app(EmailOtpService::class);

        for ($i = 0; $i < EmailOtpService::MAX_ATTEMPTS; $i++) {
            $this->assertNull($otps->verify(self::EMAIL, EmailOtpService::PASSWORD_RESET, $this->wrongCode($code)));
        }

        $this->assertNull($otps->verify(self::EMAIL, EmailOtpService::PASSWORD_RESET, $code));
    }

    public function test_a_code_works_once_for_its_own_purpose_and_expires(): void
    {
        $otps = app(EmailOtpService::class);
        $code = $this->issueCode(EmailOtpService::REGISTRATION);
        $this->assertNull($otps->verify(self::EMAIL, EmailOtpService::PASSWORD_RESET, $code));
        $this->assertNotNull($otps->verify(self::EMAIL, EmailOtpService::REGISTRATION, $code));
        $this->assertNull($otps->verify(self::EMAIL, EmailOtpService::REGISTRATION, $code));

        $code = $this->issueCode(EmailOtpService::REGISTRATION);
        $this->travel(6)->minutes();
        $this->assertNull($otps->verify(self::EMAIL, EmailOtpService::REGISTRATION, $code));
    }

    public function test_resetting_a_password_needs_the_proof_token(): void
    {
        $user = User::factory()->create(['email' => self::EMAIL]);
        $user->createToken('old-login');
        $reset = ['email' => self::EMAIL, 'password' => 'NewPassword1', 'password_confirmation' => 'NewPassword1'];

        $token = $this->postJson('/api/auth/forgot-password/verify-otp', [
            'email' => self::EMAIL,
            'otp' => $this->issueCode(EmailOtpService::PASSWORD_RESET),
        ])->assertOk()->json('verification_token');

        // Someone who only knows that this email was just verified.
        $this->postJson('/api/auth/forgot-password/reset-password', $reset)->assertUnprocessable();
        $this->postJson('/api/auth/forgot-password/reset-password', $reset + ['verification_token' => 'guess'])->assertUnprocessable();
        $this->assertTrue(Hash::check('password', $user->fresh()->password));

        $this->postJson('/api/auth/forgot-password/reset-password', $reset + ['verification_token' => $token])->assertOk();
        $this->assertTrue(Hash::check('NewPassword1', $user->fresh()->password));
        $this->assertSame(0, $user->tokens()->count(), 'Old logins must end.');

        $this->postJson('/api/auth/forgot-password/reset-password', $reset + ['verification_token' => $token])->assertUnprocessable();
    }

    public function test_responses_do_not_reveal_who_has_an_account(): void
    {
        User::factory()->create(['email' => self::EMAIL]);
        $answers = fn (string $url, array $body) => collect([self::EMAIL, 'nobody@example.com'])
            ->map(fn ($email) => $this->postJson($url, ['email' => $email] + $body))
            ->map(fn ($response) => [$response->status(), $response->json()]);

        foreach ([
            ['/api/auth/login', ['password' => 'wrong', 'portal' => 'recruiter']],
            ['/api/auth/forgot-password/send-otp', []],
            ['/api/registration/send-otp', []],
        ] as [$url, $body]) {
            [$known, $unknown] = $answers($url, $body);
            $this->assertSame($known, $unknown, $url);
        }
        Mail::assertSent(GenericPortalMail::class, 3);
    }

    public function test_repeated_logins_and_code_requests_are_limited(): void
    {
        User::factory()->create(['email' => self::EMAIL]);
        $login = ['email' => self::EMAIL, 'password' => 'wrong', 'portal' => 'recruiter'];
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/auth/login', $login)->assertUnauthorized();
            $this->postJson('/api/auth/forgot-password/send-otp', ['email' => self::EMAIL])->assertOk();
        }

        $this->postJson('/api/auth/login', ['password' => 'password'] + $login)->assertTooManyRequests();
        $this->postJson('/api/auth/forgot-password/send-otp', ['email' => strtoupper(self::EMAIL)])->assertTooManyRequests();
    }

    public function test_drafts_need_the_token_and_never_keep_the_password(): void
    {
        $draft = ['email' => self::EMAIL, 'current_step' => 2, 'form_data' => [
            'company_name' => 'Example Ltd', 'password' => 'Recruiter123', 'password_confirmation' => 'Recruiter123',
        ]];
        $token = $this->registrationToken();

        $this->postJson('/api/registration/save-draft', $draft + ['verification_token' => 'guess'])->assertUnprocessable();
        $this->postJson('/api/registration/save-draft', $draft + ['verification_token' => $token])->assertOk();
        $this->assertSame(['company_name' => 'Example Ltd'], RegistrationDraft::sole()->form_data);

        // Drafts can no longer be read by email address alone.
        $this->getJson('/api/registration/draft?email='.self::EMAIL)->assertNotFound();
    }

    public function test_verifying_again_returns_the_saved_draft_until_it_expires(): void
    {
        $verify = fn () => $this->postJson('/api/registration/verify-otp', [
            'email' => self::EMAIL,
            'otp' => $this->issueCode(EmailOtpService::REGISTRATION),
        ])->assertOk();
        $token = $verify()->json('verification_token');
        $this->postJson('/api/registration/save-draft', [
            'email' => self::EMAIL, 'verification_token' => $token, 'current_step' => 2, 'form_data' => ['company_name' => 'Example Ltd'],
        ])->assertOk();

        $verify()->assertJsonPath('draft.form_data.company_name', 'Example Ltd');

        $this->travel(8)->days();
        $verify()->assertJsonPath('draft.form_data', []);
    }

    public function test_registration_creates_a_signed_in_recruiter(): void
    {
        $token = $this->registrationToken();
        $form = $this->registrationForm(['verification_token' => $token, 'role' => 'admin']);

        $response = $this->postJson('/api/registration/submit', $form)->assertCreated();

        $user = User::sole();
        $this->assertSame('recruiter', $user->role);
        $this->assertNotNull($user->email_verified_at);
        $this->assertTrue(Hash::check('Recruiter123', $user->password));
        $this->assertSame(0, EmailVerificationOtp::count());
        $this->withToken($response->json('token'))->getJson('/api/auth/user')
            ->assertOk()->assertJsonPath('user.company_name', 'Example Ltd');
    }

    public function test_registration_needs_a_token_for_the_same_email(): void
    {
        $token = $this->registrationToken('attacker@example.com');

        $this->postJson('/api/registration/submit', $this->registrationForm(['verification_token' => $token]))
            ->assertUnprocessable();
        $this->assertSame(0, User::count());
    }

    public function test_logins_expire(): void
    {
        $token = User::factory()->create()->createToken('spa-login')->plainTextToken;
        $this->travel(config('sanctum.expiration') + 1)->minutes();
        $this->withToken($token)->getJson('/api/auth/user')->assertUnauthorized();
    }

    public function test_the_upgrade_removes_passwords_from_old_drafts(): void
    {
        $migration = require database_path('migrations/2026_12_24_000001_secure_email_otps_and_registration_drafts.php');
        $migration->down();
        DB::table('registration_drafts')->insert([
            'email' => self::EMAIL,
            'form_data' => json_encode(['company_name' => 'Example Ltd', 'password' => 'Recruiter123']),
        ]);

        $migration->up();

        $this->assertSame(['company_name' => 'Example Ltd'], RegistrationDraft::sole()->form_data);
    }

    public function test_the_admin_account_comes_from_the_environment(): void
    {
        config(['portal.admin' => ['email' => 'cdc@example.com', 'password' => 'a-long-test-password']]);
        $this->seed(AdminUserSeeder::class);
        $this->assertTrue(User::sole()->isAdmin());
        $this->assertTrue(Hash::check('a-long-test-password', User::sole()->password));

        config(['portal.admin' => ['email' => 'cdc@example.com', 'password' => null]]);
        $this->expectExceptionMessage('ADMIN_PASSWORD');
        $this->seed(AdminUserSeeder::class);
    }
}
