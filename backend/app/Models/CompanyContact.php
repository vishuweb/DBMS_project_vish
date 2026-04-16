<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class CompanyContact extends Model
{
    use HasFactory;

    protected $fillable = [
        'company_id',
        'contact_name',
        'designation',
        'email',
        'phone',
        'landline',
        'contact_type',
        'is_primary',
    ];

    public function company()
    {
        return $this->belongsTo(Company::class);
    }
}