<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Jnf;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class JnfWizardController extends Controller
{
    /**
     * Create a new draft JNF row (wizard in progress).
     * POST /api/jnfs/wizard/draft
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'company_id'   => 'required|integer|exists:companies,id',
            'current_step' => 'required|integer|min:0|max:4',
            'form_data'    => 'nullable|array',
        ]);

        $form = $validated['form_data'] ?? [];
        $attrs = $this->mapWizardToAttributes($form);
        $attrs['company_id'] = $validated['company_id'];
        $attrs['status'] = 'draft';
        $attrs['current_step'] = $validated['current_step'];
        $attrs['wizard_form_data'] = $form;

        $jnf = Jnf::create($attrs);

        return response()->json([
            'message' => 'Draft saved.',
            'data'    => $jnf,
        ], 201);
    }

    /**
     * Update an existing draft JNF.
     * PUT /api/jnfs/{jnf}/wizard/draft
     */
    public function update(Request $request, Jnf $jnf): JsonResponse
    {
        $validated = $request->validate([
            'company_id'   => 'required|integer|exists:companies,id',
            'current_step' => 'required|integer|min:0|max:4',
            'form_data'    => 'nullable|array',
        ]);

        if ((int) $jnf->company_id !== (int) $validated['company_id']) {
            return response()->json(['message' => 'This JNF does not belong to your company.'], 403);
        }

        $editable = in_array($jnf->status, ['draft', 'reverted'], true)
            || ($jnf->status === 'submitted' && ! $jnf->recruiter_self_edit_consumed);
        if (! $editable) {
            return response()->json(['message' => 'This JNF is not open for editing in the wizard.'], 422);
        }

        $form = $validated['form_data'] ?? [];
        $attrs = $this->mapWizardToAttributes($form);
        if ($jnf->jnf_code) {
            $attrs['jnf_code'] = $jnf->jnf_code;
        }
        $attrs['current_step'] = $validated['current_step'];
        $attrs['wizard_form_data'] = $form;

        $jnf->update($attrs);

        return response()->json([
            'message' => 'Draft saved.',
            'data'    => $jnf->fresh(),
        ]);
    }

    /**
     * Map React wizard JSON to denormalized jnfs columns for list views.
     */
    private function mapWizardToAttributes(array $w): array
    {
        $locMode = strtolower((string) ($w['location_mode'] ?? 'Onsite'));
        $locationType = 'in_office';
        if (str_contains($locMode, 'remote')) {
            $locationType = 'remote';
        } elseif (str_contains($locMode, 'hybrid')) {
            $locationType = 'hybrid';
        }

        $salary = is_array($w['salary'] ?? null) ? $w['salary'] : [];
        $currency = $salary['currency'] ?? 'INR (₹)';

        $minH = $w['min_hires'] ?? null;
        $maxH = $w['expected_hires'] ?? null;

        return [
            'jnf_code'              => null,
            'recruitment_cycle'     => $w['recruitment_cycle'] ?? '2024-25',
            'designation'           => $w['job_title'] ?? $w['designation'] ?? null,
            'department_function'   => $w['domain'] ?? null,
            'job_description'       => $w['job_description'] ?? null,
            'responsibilities'      => $w['responsibilities'] ?? null,
            'skills_required'       => isset($w['skills']) && is_array($w['skills'])
                ? implode(', ', $w['skills'])
                : (string) ($w['skills'] ?? ''),
            'location_type'         => $locationType,
            'location_text'         => $w['place_of_posting'] ?? null,
            'min_recruits'          => $minH !== null && $minH !== '' ? (int) $minH : null,
            'max_recruits'          => $maxH !== null && $maxH !== '' ? (int) $maxH : null,
            'currency_type'         => $currency,
            'bond_details'          => $w['bond_details'] ?? null,
            'additional_details'    => $w['additional_info'] ?? null,
        ];
    }
}
