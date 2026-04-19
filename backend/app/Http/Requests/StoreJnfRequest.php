<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreJnfRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'company_id' => 'required|exists:companies,id',
            'jnf_code'   => ['nullable', 'string', 'max:255', Rule::unique('jnfs', 'jnf_code')->ignore($this->route('jnf'))],
            'recruitment_cycle' => 'nullable|string|max:255',
            'designation' => 'required|string|max:255',
            'department_function' => 'nullable|string|max:255',
            'job_description' => 'nullable|string',
            'job_description_pdf_path' => 'nullable|string|max:255',
            'job_description_pdf_original_name' => 'nullable|string|max:255',
            'responsibilities' => 'nullable|string',
            'skills_required' => 'nullable|string',
            'location_type' => 'nullable|string|max:255',
            'location_text' => 'nullable|string|max:255',
            'min_recruits' => 'nullable|integer|min:1',
            'max_recruits' => 'nullable|integer|min:1|gte:min_recruits',
            'joining_date' => 'nullable|date',
            'currency_type' => 'nullable|string|max:50',
            'salary_structure_pdf_path' => 'nullable|string|max:255',
            'salary_structure_pdf_original_name' => 'nullable|string|max:255',
            'bond_required' => 'nullable|boolean',
            'bond_duration_months' => 'nullable|integer|min:0',
            'bond_details' => 'nullable|string',
            'bond_structure_pdf_path' => 'nullable|string|max:255',
            'bond_structure_pdf_original_name' => 'nullable|string|max:255',
            'additional_details' => 'nullable|string',
            'status' => 'nullable|string|max:50',
            'submitted_at' => 'nullable|date',
            'approved_at' => 'nullable|date',
            'approved_by' => 'nullable|exists:users,id',
            'rejection_reason' => 'nullable|string',
            'admin_notes' => 'nullable|string',
            'wizard_form_data' => 'nullable|array',
            'current_step' => 'nullable|integer|min:0|max:10',
        ];
    }
}