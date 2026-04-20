<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FormTempDraft extends Model
{
    use HasFactory;

    protected $fillable = [
        'company_id',
        'form_type',
        'current_step',
        'form_data',
        'last_saved_at',
    ];

    protected function casts(): array
    {
        return [
            'form_data' => 'array',
            'last_saved_at' => 'datetime',
        ];
    }
}

