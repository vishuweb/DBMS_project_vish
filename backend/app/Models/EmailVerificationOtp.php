<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class EmailVerificationOtp extends Model
{
    use HasFactory;

    protected $fillable = [
        'email',
        'purpose',
        'otp_hash',
        'expires_at',
        'verified_at',
        'proof_hash',
        'proof_expires_at',
        'attempts',
    ];

    protected function casts(): array
    {
        return [
            'expires_at' => 'datetime',
            'verified_at' => 'datetime',
            'proof_expires_at' => 'datetime',
        ];
    }
}