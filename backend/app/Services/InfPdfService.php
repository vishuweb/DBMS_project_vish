<?php

namespace App\Services;

use App\Models\Inf;
use App\Support\EligibilityWizardJson;
use Carbon\Carbon;

/**
 * Formats INF rows for DomPDF (Barryvdh/laravel-dompdf) — same stack as JNF PDFs.
 */
class InfPdfService
{
    private const TZ = 'Asia/Kolkata';

    public function formatForPdf(int $id): array
    {
        $inf = Inf::with([
            'company.contacts',
            'eligibilityRule',
            'allowedGenders',
            'allowedPrograms.stipendDetail',
            'allowedPrograms.programDepartmentMap',
            'selectionRounds',
        ])->findOrFail($id);

        return [
            'meta'         => $this->formatMeta($inf),
            'company'      => $this->formatCompany($inf->company),
            'internship'   => $this->formatInternship($inf),
            'stipend'      => $this->formatStipend($inf),
            'eligibility'  => $this->formatEligibility($inf),
            'selection'    => $this->formatSelection($inf),
            'ppo'          => $this->formatPpo($inf),
            'additional'   => $this->formatAdditional($inf),
            'generated_at' => $this->formatDateTimeIst(now()),
        ];
    }

    private function formatDateTimeIst(\DateTimeInterface|string|null $dt): string
    {
        if ($dt === null || $dt === '') {
            return '—';
        }

        return Carbon::parse($dt)->timezone(self::TZ)->format('d M Y, h:i A');
    }

    private function formatMeta(Inf $inf): array
    {
        return [
            'inf_code'          => $inf->inf_code ?: 'N/A',
            'recruitment_cycle' => $inf->recruitment_cycle ?: 'N/A',
            'status'            => ucfirst($inf->status ?? 'N/A'),
            'submitted_at'      => $inf->submitted_at
                ? $this->formatDateTimeIst($inf->submitted_at)
                : 'Not submitted',
            'approved_at'       => $inf->approved_at
                ? $this->formatDateTimeIst($inf->approved_at)
                : null,
        ];
    }

    private function formatCompany($company): array
    {
        if (! $company) {
            return [
                'name'     => 'N/A',
                'industry' => 'N/A',
                'website'  => 'N/A',
                'address'  => 'N/A',
                'email'    => 'N/A',
                'phone'    => 'N/A',
                'about'    => 'N/A',
                'contacts' => [],
            ];
        }

        $addressParts = array_filter([
            $company->headquarters_address,
            $company->city ?? $company->hq_city,
            $company->state,
            $company->country ?? $company->hq_country,
            $company->postal_code,
        ]);

        $contacts = ($company->contacts ?? collect())->map(function ($c) {
            return [
                'name'        => $c->contact_name ?: 'N/A',
                'designation' => $c->designation ?: 'N/A',
                'email'       => $c->email ?: 'N/A',
                'phone'       => $c->phone ?: 'N/A',
                'type'        => ucfirst($c->contact_type ?? 'N/A'),
            ];
        })->toArray();

        return [
            'name'     => $company->company_name ?: 'N/A',
            'industry' => $company->industry ?: 'N/A',
            'website'  => $company->website ?: 'N/A',
            'address'  => ! empty($addressParts) ? implode(', ', $addressParts) : 'N/A',
            'email'    => $company->official_email ?: 'N/A',
            'phone'    => $company->official_phone ?: 'N/A',
            'about'    => $company->about_company ?: 'N/A',
            'contacts' => $contacts,
        ];
    }

    private function formatInternship(Inf $inf): array
    {
        $locationType = match ($inf->location_type) {
            'in_office' => 'On-site',
            'remote'    => 'Remote',
            'hybrid'    => 'Hybrid',
            default     => $inf->location_type ?? 'N/A',
        };

        $skills = $inf->skills_required
            ? array_map('trim', explode(',', $inf->skills_required))
            : [];

        return [
            'designation'         => $inf->designation ?: 'N/A',
            'contact_name'        => $inf->contact_name ?: 'N/A',
            'department_function' => $inf->department_function ?: 'N/A',
            'internship_type'     => $inf->internship_type ?: 'N/A',
            'duration_weeks'      => $inf->duration_weeks ? ($inf->duration_weeks.' weeks') : 'N/A',
            'start_date'          => $inf->start_date
                ? $inf->start_date->format('d M Y')
                : 'N/A',
            'job_description'     => $inf->job_description ?: 'N/A',
            'responsibilities'    => $inf->responsibilities ?: 'N/A',
            'skills_required'     => $skills,
            'location_type'       => $locationType,
            'location_text'       => $inf->location_text ?: 'N/A',
            'min_recruits'        => $inf->min_recruits ?? 'N/A',
            'max_recruits'        => $inf->max_recruits ?? 'N/A',
        ];
    }

    private function formatStipend(Inf $inf): array
    {
        $wizard = is_array($inf->wizard_form_data) ? $inf->wizard_form_data : [];
        $wizardStipend = is_array($wizard['stipend'] ?? null) ? $wizard['stipend'] : [];
        $currency = $inf->currency_type ?: ($wizardStipend['currency'] ?? 'INR (₹)');

        $programs = ($inf->allowedPrograms ?? collect())->map(function ($ap) use ($currency) {
            $sd = $ap->stipendDetail;
            $name = $ap->display_name
                ?? $ap->programDepartmentMap?->display_name
                ?? ('Program #'.$ap->id);

            return [
                'program'         => $name,
                'monthly_stipend' => $sd && $sd->monthly_stipend
                    ? $this->formatMoney($sd->monthly_stipend, $currency)
                    : 'N/A',
                'total_stipend'   => $sd && $sd->total_stipend
                    ? $this->formatMoney($sd->total_stipend, $currency)
                    : 'N/A',
            ];
        })->toArray();

        $baseMonthly = $inf->stipend_monthly
            ? $this->formatMoney((float) $inf->stipend_monthly, $currency)
            : null;

        if (empty($programs)) {
            $rows = is_array($wizardStipend['rows'] ?? null) ? $wizardStipend['rows'] : [];
            foreach ($rows as $program => $row) {
                if (!is_array($row)) {
                    continue;
                }
                $monthly = $row['monthly_stipend'] ?? null;
                $total = $row['total_stipend'] ?? null;
                $programs[] = [
                    'program' => $program === 'all' ? 'All Programs' : (string) $program,
                    'monthly_stipend' => ($monthly !== null && $monthly !== '') ? $this->formatMoney((float) $monthly, $currency) : 'N/A',
                    'total_stipend' => ($total !== null && $total !== '') ? $this->formatMoney((float) $total, $currency) : 'N/A',
                ];
            }
        }

        return [
            'currency'       => $currency,
            'base_monthly'   => $baseMonthly ?: (($wizardStipend['stipend_monthly'] ?? null) !== null && ($wizardStipend['stipend_monthly'] ?? '') !== '' ? $this->formatMoney((float) $wizardStipend['stipend_monthly'], $currency) : null),
            'stipend_breakup'=> $inf->stipend_breakup ?: ($wizardStipend['stipend_breakup'] ?? null),
            'programs'       => $programs,
        ];
    }

    private function formatMoney(float $value, string $currency): string
    {
        $sym = str_contains($currency, 'INR') || $currency === 'INR' ? '₹' : '';

        return $sym.number_format($value, 0);
    }

    private function formatEligibility(Inf $inf): array
    {
        $rule = $inf->eligibilityRule;

        $genders = ($inf->allowedGenders ?? collect())->map(function ($g) {
            return ucfirst($g->gender_code ?? 'All');
        })->toArray();

        $programs = ($inf->allowedPrograms ?? collect())->map(function ($ap) {
            return $ap->display_name
                ?? $ap->programDepartmentMap?->display_name
                ?? '';
        })->filter(fn ($v) => ! empty(trim($v)))->toArray();

        $wizard = EligibilityWizardJson::parse($rule?->additional_text);

        return [
            'min_cgpa'                 => $rule?->min_cgpa ?? 'N/A',
            'max_backlogs_allowed'     => $rule?->max_backlogs_allowed ?? 'N/A',
            'active_backlogs_allowed'  => $rule ? ($rule->active_backlogs_allowed ? 'Yes' : 'No') : 'N/A',
            'min_class_10_percent'     => $rule?->min_class_10_percent ? ($rule->min_class_10_percent.'%') : 'N/A',
            'min_class_12_percent'     => $rule?->min_class_12_percent ? ($rule->min_class_12_percent.'%') : 'N/A',
            'additional_text'          => $wizard['is_matrix'] ? null : ($wizard['plain_text'] ?? $rule?->additional_text),
            'wizard'                   => $wizard,
            'allowed_genders'          => $genders,
            'allowed_programs'         => $programs,
        ];
    }

    private function formatSelection(Inf $inf): array
    {
        return ($inf->selectionRounds ?? collect())
            ->sortBy('round_order')
            ->map(function ($r) {
                return [
                    'order'       => $r->round_order ?? '—',
                    'type'        => $r->round_type ?: 'N/A',
                    'mode'        => ucfirst($r->mode ?? 'N/A'),
                    'description' => $r->description ?: 'N/A',
                    'duration'    => $r->duration_minutes ? ($r->duration_minutes.' min') : 'N/A',
                ];
            })->values()->toArray();
    }

    private function formatPpo(Inf $inf): array
    {
        return [
            'available' => $inf->ppo_available ? 'Yes' : 'No',
            'details'   => $inf->ppo_details ?: 'N/A',
            'ctc'       => $inf->ppo_ctc ? $this->formatMoney((float) $inf->ppo_ctc, $inf->currency_type ?: 'INR') : 'N/A',
        ];
    }

    private function formatAdditional(Inf $inf): array
    {
        return [
            'additional_details' => $inf->additional_details ?: null,
            'admin_notes'        => $inf->admin_notes ?: null,
        ];
    }
}
