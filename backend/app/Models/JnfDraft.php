<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class JnfDraft extends Model
{
    use HasFactory;

    protected $fillable = [
        'company_id',
        'current_step',
        'form_data',
        'last_saved_at',
    ];

    protected function casts(): array
    {
        return [
            'form_data'     => 'array',
            'last_saved_at' => 'datetime',
        ];
    }

    public function company()
    {
        return $this->belongsTo(Company::class);
    }
}
