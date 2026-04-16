<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class TermsAcceptance extends Model
{
    use HasFactory;

    protected $fillable = [
        'company_id',
        'terms_version',
        'accepted_by_user_id',
        'accepted_at',
        'ip_address',
        'checkbox_payload_json',
    ];

    public function company()
    {
        return $this->belongsTo(Company::class);
    }

    public function acceptedBy()
    {
        return $this->belongsTo(User::class, 'accepted_by_user_id');
    }
}