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

    protected function casts(): array
    {
        return [
            'email_verified' => 'boolean',
            'form_data' => 'array',
            'expires_at' => 'datetime',
        ];
    }
}