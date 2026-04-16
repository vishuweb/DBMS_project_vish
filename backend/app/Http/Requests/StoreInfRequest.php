<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreInfRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'company_id'                      => 'required|exists:companies,id',
            'inf_code'                        => 'nullable|string|max:255|unique:infs,inf_code',
            'recruitment_cycle'               => 'nullable|string|max:255',
            'designation'                     => 'required|string|max:255',
            'department_function'             => 'nullable|string|max:255',
            'internship_type'                 => 'nullable|string|max:50',
            'duration_weeks'                  => 'nullable|integer|min:1',
            'start_date'                      => 'nullable|date',
            'job_description'                 => 'nullable|string',
            'job_description_pdf_path'        => 'nullable|string|max:255',
            'job_description_pdf_original_name' => 'nullable|string|max:255',
            'responsibilities'                => 'nullable|string',
            'skills_required'                 => 'nullable|string',
            'location_type'                   => 'nullable|string|max:255',
            'location_text'                   => 'nullable|string|max:255',
            'min_recruits'                    => 'nullable|integer|min:1',
            'max_recruits'                    => 'nullable|integer|min:1',
            'currency_type'                   => 'nullable|string|max:50',
            'stipend_monthly'                 => 'nullable|numeric|min:0',
            'stipend_breakup'                 => 'nullable|string',
            'ppo_available'                   => 'nullable|boolean',
            'ppo_details'                     => 'nullable|string',
            'ppo_ctc'                         => 'nullable|numeric|min:0',
            'additional_details'              => 'nullable|string',
            'status'                          => 'nullable|string|max:50',
            'submitted_at'                    => 'nullable|date',
            'approved_at'                     => 'nullable|date',
            'approved_by'                     => 'nullable|exists:users,id',
            'rejection_reason'                => 'nullable|string',
            'admin_notes'                     => 'nullable|string',
        ];
    }
}
