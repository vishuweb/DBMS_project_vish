<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreCompanyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'user_id' => 'required|exists:users,id|unique:companies,user_id',
            'company_name' => 'required|string|max:255',
            'logo_path' => 'nullable|string|max:255',
            'website' => 'nullable|url|max:255',
            'industry' => 'nullable|string|max:255',
            'company_type' => 'nullable|string|max:255',
            'about_company' => 'nullable|string',
            'headquarters_address' => 'nullable|string',
            'city' => 'nullable|string|max:255',
            'state' => 'nullable|string|max:255',
            'country' => 'nullable|string|max:255',
            'postal_code' => 'nullable|string|max:50',
            'official_email' => 'nullable|email|max:255',
            'official_phone' => 'nullable|string|max:20',
            'company_file_path' => 'nullable|string|max:255',
            'company_file_original_name' => 'nullable|string|max:255',
        ];
    }
}