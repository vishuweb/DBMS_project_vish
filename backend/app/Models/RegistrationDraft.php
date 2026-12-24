<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class RegistrationDraft extends Model
{
    use HasFactory;

    protected $fillable = [
        'email',
        'current_step',
        'email_verified',
        'form_data',
        'expires_at',
    ];

    /** Never keep these in a draft, whatever the browser sends. */
    private const SECRET_FIELDS = ['password', 'password_confirmation', 'otp', 'verification_token'];

    public static function withoutSecrets(array $formData): array
    {
        return array_diff_key($formData, array_flip(self::SECRET_FIELDS));
    }

    protected function casts(): array
    {
        return [
            'email_verified' => 'boolean',
            'form_data' => 'array',
            'expires_at' => 'datetime',
        ];
    }
}