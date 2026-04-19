<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Inf;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class InfWizardController extends Controller
{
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

        $inf = Inf::create($attrs);

        return response()->json([
            'message' => 'Draft saved.',
            'data'    => $inf,
        ], 201);
    }

    public function update(Request $request, Inf $inf): JsonResponse
    {
        $validated = $request->validate([
            'company_id'   => 'required|integer|exists:companies,id',
            'current_step' => 'required|integer|min:0|max:4',
            'form_data'    => 'nullable|array',
        ]);

        if ((int) $inf->company_id !== (int) $validated['company_id']) {
            return response()->json(['message' => 'This INF does not belong to your company.'], 403);
        }

        $editable = in_array($inf->status, ['draft', 'reverted'], true)
            || ($inf->status === 'submitted' && ! $inf->recruiter_self_edit_consumed);
        if (! $editable) {
            return response()->json(['message' => 'This INF is not open for editing in the wizard.'], 422);
        }

        $form = $validated['form_data'] ?? [];
        $attrs = $this->mapWizardToAttributes($form);
        if ($inf->inf_code) {
            $attrs['inf_code'] = $inf->inf_code;
        }
        $attrs['current_step'] = $validated['current_step'];
        $attrs['wizard_form_data'] = $form;

        $inf->update($attrs);

        return response()->json([
            'message' => 'Draft saved.',
            'data'    => $inf->fresh(),
        ]);
    }

    private function mapWizardToAttributes(array $w): array
    {
        $locMode = strtolower((string) ($w['location_mode'] ?? 'Onsite'));
        $locationType = 'in_office';
        if (str_contains($locMode, 'remote')) {
            $locationType = 'remote';
        } elseif (str_contains($locMode, 'hybrid')) {
            $locationType = 'hybrid';
        }

        $stipend = is_array($w['stipend'] ?? null) ? $w['stipend'] : [];
        $currency = $stipend['currency'] ?? 'INR (₹)';

        $minH = $w['min_hires'] ?? null;
        $maxH = $w['expected_hires'] ?? null;

        return [
            'inf_code'              => null,
            'contact_name'          => isset($w['contact_name']) && $w['contact_name'] !== '' ? (string) $w['contact_name'] : null,
            'recruitment_cycle'     => $w['recruitment_cycle'] ?? '2024-25',
            'designation'           => $w['designation'] ?? null,
            'department_function'   => $w['domain'] ?? null,
            'internship_type'       => $w['internship_type'] ?? 'Summer',
            'duration_weeks'        => isset($w['duration_weeks']) && $w['duration_weeks'] !== '' ? (int) $w['duration_weeks'] : null,
            'start_date'            => $w['start_date'] ?? null,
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
            'stipend_monthly'       => isset($stipend['stipend_monthly']) && $stipend['stipend_monthly'] !== ''
                ? (float) $stipend['stipend_monthly'] : null,
            'stipend_breakup'       => $stipend['stipend_breakup'] ?? null,
            'ppo_available'         => (bool) ($stipend['ppo_available'] ?? false),
            'ppo_details'           => $stipend['ppo_details'] ?? null,
            'ppo_ctc'               => isset($stipend['ppo_ctc']) && $stipend['ppo_ctc'] !== '' ? (float) $stipend['ppo_ctc'] : null,
            'additional_details'    => $w['additional_info'] ?? null,
        ];
    }
}
