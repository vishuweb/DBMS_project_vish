<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Jnf extends Model
{
    use HasFactory;

    protected $fillable = [
        'company_id',
        'current_step',
        'wizard_form_data',
        'jnf_code',
        'recruitment_cycle',
        'designation',
        'department_function',
        'job_description',
        'job_description_pdf_path',
        'job_description_pdf_original_name',
        'responsibilities',
        'skills_required',
        'location_type',
        'location_text',
        'min_recruits',
        'max_recruits',
        'joining_date',
        'currency_type',
        'salary_structure_pdf_path',
        'salary_structure_pdf_original_name',
        'bond_required',
        'bond_duration_months',
        'bond_details',
        'bond_structure_pdf_path',
        'bond_structure_pdf_original_name',
        'additional_details',
        'status',
        'submitted_at',
        'approved_at',
        'approved_by',
        'rejection_reason',
        'admin_notes',
        'recruiter_self_edit_consumed',
    ];

    protected $casts = [
        'wizard_form_data' => 'array',
        'recruiter_self_edit_consumed' => 'boolean',
        'bond_required' => 'boolean',
        'joining_date' => 'date',
        'submitted_at' => 'datetime',
        'approved_at' => 'datetime',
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
        return $this->hasOne(EligibilityRule::class);
    }

    public function allowedGenders()
    {
        return $this->hasMany(JnfAllowedGender::class);
    }

    public function allowedPrograms()
    {
        return $this->hasMany(JnfAllowedProgram::class);
    }

    public function selectionRounds()
    {
        return $this->hasMany(SelectionRound::class);
    }

    public function attachments()
    {
        return $this->hasMany(JnfAttachment::class);
    }

    public function approvalHistory()
    {
        return $this->hasMany(ApprovalHistory::class);
    }
}