<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Company extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'company_name',
        'logo_path',
        'website',
        'industry',
        'company_type',
        'about_company',
        'headquarters_address',
        'city',
        'state',
        'country',
        'postal_code',
        'official_email',
        'official_phone',
        'company_file_path',
        'company_file_original_name',
        'employee_count',
        'date_of_establishment',
        'annual_turnover',
        'linkedin_url',
        'industry_tags',
        'hq_country',
        'hq_city',
        'nature_of_business',
    ];

    protected function casts(): array
    {
        return [
            'date_of_establishment' => 'date',
            'industry_tags' => 'array',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function contacts()
    {
        return $this->hasMany(CompanyContact::class);
    }
}