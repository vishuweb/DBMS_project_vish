<?php

namespace App\Services;

use App\Models\EmailVerificationOtp;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * One-time codes that prove someone can read an email address.
 *
 * A correct code is exchanged for a random proof token. The later step
 * (resetting a password or registering) must send that token back, so knowing
 * a verified email address is not enough. Codes and tokens are stored as hashes
 * and only work for the purpose they were issued for.
 */
class EmailOtpService
{
    public const REGISTRATION = 'registration';

    public const PASSWORD_RESET = 'password_reset';

    public const MAX_ATTEMPTS = 5;

    private const CODE_MINUTES = 5;

    /** How long the next step may take. Registration is a long form. */
    private const PROOF_MINUTES = [
        self::REGISTRATION => 24 * 60,
        self::PASSWORD_RESET => 15,
    ];

    public static function normalizeEmail(string $email): string
    {
        return Str::lower(trim($email));
    }

    /** Create a code, replacing any earlier one for the same purpose. */
    public function issue(string $email, string $purpose): string
    {
        $code = (string) random_int(100000, 999999);

        $this->rows($email, $purpose)->delete();
        EmailVerificationOtp::create([
            'email' => self::normalizeEmail($email),
            'purpose' => $purpose,
            'otp_hash' => Hash::make($code),
            'expires_at' => now()->addMinutes(self::CODE_MINUTES),
            'attempts' => 0,
        ]);

        return $code;
    }

    /** Exchange a correct code for a proof token, or return null. */
    public function verify(string $email, string $purpose, string $code): ?string
    {
        $row = $this->rows($email, $purpose)->latest('id')->first();
        if (! $row) {
            return null;
        }

        // Count the attempt before checking the code, in a single UPDATE, so
        // parallel guesses cannot get past the limit.
        $allowed = $this->unusedCode($row->id)
            ->where('attempts', '<', self::MAX_ATTEMPTS)
            ->increment('attempts');
        if (! $allowed || ! Hash::check($code, $row->otp_hash)) {
            return null;
        }

        $proof = Str::random(64);
        $claimed = $this->unusedCode($row->id)->update([
            'verified_at' => now(),
            'proof_hash' => hash('sha256', $proof),
            'proof_expires_at' => now()->addMinutes(self::PROOF_MINUTES[$purpose]),
        ]);

        return $claimed ? $proof : null;
    }

    public function hasProof(string $email, string $purpose, string $proof): bool
    {
        return $this->provenRows($email, $purpose, $proof)->exists();
    }

    /** Use up a proof token. Only the first caller gets true. */
    public function consumeProof(string $email, string $purpose, string $proof): bool
    {
        return $this->provenRows($email, $purpose, $proof)->delete() > 0;
    }

    private function rows(string $email, string $purpose)
    {
        return EmailVerificationOtp::where('email', self::normalizeEmail($email))->where('purpose', $purpose);
    }

    private function unusedCode(int $id)
    {
        return EmailVerificationOtp::whereKey($id)->whereNull('verified_at')->where('expires_at', '>', now());
    }

    private function provenRows(string $email, string $purpose, string $proof)
    {
        return $this->rows($email, $purpose)
            ->where('proof_hash', hash('sha256', $proof))
            ->where('proof_expires_at', '>', now());
    }
}
