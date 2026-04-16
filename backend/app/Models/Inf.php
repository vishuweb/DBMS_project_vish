<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Inf extends Model
{
    use HasFactory;

    protected $fillable = [
        'company_id',
        'inf_code',
        'recruitment_cycle',
        'designation',
        'department_function',
        'internship_type',
        'duration_weeks',
        'start_date',
        'job_description',
        'job_description_pdf_path',
        'job_description_pdf_original_name',
        'responsibilities',
        'skills_required',
        'location_type',
        'location_text',
        'min_recruits',
        'max_recruits',
        'currency_type',
        'stipend_monthly',
        'stipend_breakup',
        'ppo_available',
        'ppo_details',
        'ppo_ctc',
        'additional_details',
        'status',
        'submitted_at',
        'approved_at',
        'approved_by',
        'rejection_reason',
        'admin_notes',
    ];

    protected $casts = [
        'ppo_available' => 'boolean',
        'start_date'    => 'date',
        'submitted_at'  => 'datetime',
        'approved_at'   => 'datetime',
    ];

    public function company()
    {
        return $this->belongsTo(Company::class);
    }

    public function approver()
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function eligibilityRule()
    {
        return $this->hasOne(InfEligibilityRule::class);
    }

    public function allowedGenders()
    {
        return $this->hasMany(InfAllowedGender::class);
    }

    public function allowedPrograms()
    {
        return $this->hasMany(InfAllowedProgram::class);
    }

    public function selectionRounds()
    {
        return $this->hasMany(InfSelectionRound::class);
    }

    public function approvalHistory()
    {
        return $this->hasMany(InfApprovalHistory::class);
    }
}
