<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class JnfSalaryDetail extends Model
{
    use HasFactory;

    protected $fillable = [
        'jnf_allowed_program_id',
        'ctc_per_annum',
        'base_salary_per_annum',
        'monthly_fixed_salary',
        'one_time_bonus',
        'retention_bonus',
        'esops',
        'stocks_options',
        'salary_additional_info',
    ];

    public function allowedProgram()
    {
        return $this->belongsTo(JnfAllowedProgram::class, 'jnf_allowed_program_id');
    }
}