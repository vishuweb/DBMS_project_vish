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

        $user = $request->user();
        if (!$user->isAdmin() && (int) $validated['company_id'] !== (int) $user->company?->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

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

        $user = $request->user();
        if (!$user->isAdmin() && (int) $inf->company_id !== (int) $user->company?->id) {
            return response()->json(['message' => 'This INF does not belong to your company.'], 403);
        }

        $editable = $user->isAdmin() || in_array($inf->status, ['draft', 'reverted'], true);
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

    /**
     * Duplicate an existing INF into a fresh draft for editing.
     * POST /api/infs/{inf}/duplicate
     */
    public function duplicate(Request $request, Inf $inf): JsonResponse
    {
        $validated = $request->validate([
            'company_id' => 'required|integer|exists:companies,id',
        ]);

        $user = $request->user();
        if (!$user->isAdmin() && (int) $inf->company_id !== (int) $user->company?->id) {
            return response()->json(['message' => 'This INF does not belong to your company.'], 403);
        }

        if ($inf->status === 'draft') {
            return response()->json(['message' => 'Draft INFs are already editable.'], 422);
        }

        $form = is_array($inf->wizard_form_data) && count($inf->wizard_form_data) > 0
            ? $inf->wizard_form_data
            : $this->mapInfToWizardFallback($inf);

        $attrs = $this->mapWizardToAttributes($form);
        $attrs['company_id'] = $inf->company_id;
        $attrs['status'] = 'draft';
        $attrs['current_step'] = 0;
        $attrs['wizard_form_data'] = $form;
        $attrs['inf_code'] = null;
        $attrs['submitted_at'] = null;
        $attrs['approved_at'] = null;
        $attrs['approved_by'] = null;
        $attrs['rejection_reason'] = null;
        $attrs['admin_notes'] = null;
        $attrs['recruiter_self_edit_consumed'] = false;

        $draft = Inf::create($attrs);

        return response()->json([
            'message' => 'INF duplicated as draft.',
            'data' => $draft,
        ], 201);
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

    private function mapInfToWizardFallback(Inf $inf): array
    {
        return [
            'contact_name' => $inf->contact_name ?? '',
            'designation' => $inf->designation ?? '',
            'domain' => $inf->department_function ?? '',
            'internship_type' => $inf->internship_type ?? 'Summer',
            'duration_weeks' => $inf->duration_weeks ?? '',
            'start_date' => $inf->start_date ? $inf->start_date->format('Y-m-d') : '',
            'job_description' => $inf->job_description ?? '',
            'responsibilities' => $inf->responsibilities ?? '',
            'skills' => array_values(array_filter(array_map('trim', explode(',', (string) ($inf->skills_required ?? ''))))),
            'place_of_posting' => $inf->location_text ?? '',
            'location_mode' => match ($inf->location_type) {
                'remote' => 'Remote',
                'hybrid' => 'Hybrid',
                default => 'Onsite',
            },
            'min_hires' => $inf->min_recruits ?? '',
            'expected_hires' => $inf->max_recruits ?? '',
            'additional_info' => $inf->additional_details ?? '',
            'stipend' => [
                'currency' => $inf->currency_type ?? 'INR (₹)',
                'stipend_monthly' => $inf->stipend_monthly ?? '',
                'stipend_breakup' => $inf->stipend_breakup ?? '',
                'ppo_available' => (bool) ($inf->ppo_available ?? false),
                'ppo_details' => $inf->ppo_details ?? '',
                'ppo_ctc' => $inf->ppo_ctc ?? '',
            ],
        ];
    }
}
