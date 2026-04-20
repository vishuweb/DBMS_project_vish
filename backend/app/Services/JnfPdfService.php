<?php

namespace App\Services;

use App\Models\Jnf;
use App\Support\EligibilityWizardJson;
use Carbon\Carbon;

class JnfPdfService
{
    /** Display timestamps in IST for CDC users. */
    private const TZ = 'Asia/Kolkata';

    /**
     * Load and format all JNF data for PDF rendering.
     * Every field is null-safe — no null/undefined will appear in the PDF.
     */
    public function formatForPdf(int $id): array
    {
        $jnf = Jnf::with([
            'company.contacts',
            'eligibilityRule',
            'allowedGenders',
            'allowedPrograms.salaryDetail',
            'allowedPrograms.programDepartmentMap.program',
            'allowedPrograms.programDepartmentMap.department',
            'selectionRounds',
        ])->findOrFail($id);

        return [
            'meta'       => $this->formatMeta($jnf),
            'company'    => $this->formatCompany($jnf->company),
            'job'        => $this->formatJob($jnf),
            'salary'     => $this->formatSalary($jnf),
            'eligibility'=> $this->formatEligibility($jnf),
            'selection'  => $this->formatSelection($jnf),
            'bond'       => $this->formatBond($jnf),
            'additional' => $this->formatAdditional($jnf),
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

    // ─── META ────────────────────────────────────────────────────────────────────

    private function formatMeta(Jnf $jnf): array
    {
        return [
            'jnf_code'          => $jnf->jnf_code ?: 'N/A',
            'recruitment_cycle' => $jnf->recruitment_cycle ?: 'N/A',
            'status'            => ucfirst($jnf->status ?? 'N/A'),
            'submitted_at'      => $jnf->submitted_at
                ? $this->formatDateTimeIst($jnf->submitted_at)
                : 'Not submitted',
            'approved_at'       => $jnf->approved_at
                ? $this->formatDateTimeIst($jnf->approved_at)
                : null,
        ];
    }

    // ─── COMPANY ─────────────────────────────────────────────────────────────────

    private function formatCompany($company): array
    {
        if (!$company) {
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
            'address'  => !empty($addressParts) ? implode(', ', $addressParts) : 'N/A',
            'email'    => $company->official_email ?: 'N/A',
            'phone'    => $company->official_phone ?: 'N/A',
            'about'    => $company->about_company ?: 'N/A',
            'contacts' => $contacts,
        ];
    }

    // ─── JOB DETAILS ─────────────────────────────────────────────────────────────

    private function formatJob(Jnf $jnf): array
    {
        $locationType = match ($jnf->location_type) {
            'in_office' => 'On-site',
            'remote'    => 'Remote',
            'hybrid'    => 'Hybrid',
            default     => $jnf->location_type ?? 'N/A',
        };

        return [
            'designation'         => $jnf->designation ?: 'N/A',
            'department_function' => $jnf->department_function ?: 'N/A',
            'job_description'     => $jnf->job_description ?: 'N/A',
            'responsibilities'    => $jnf->responsibilities ?: 'N/A',
            'skills_required'     => $jnf->skills_required
                ? array_map('trim', explode(',', $jnf->skills_required))
                : [],
            'location_type'       => $locationType,
            'location_text'       => $jnf->location_text ?: 'N/A',
            'min_recruits'        => $jnf->min_recruits ?? 'N/A',
            'max_recruits'        => $jnf->max_recruits ?? 'N/A',
            'joining_date'        => $jnf->joining_date
                ? $jnf->joining_date->format('d M Y')
                : 'N/A',
        ];
    }

    // ─── SALARY ──────────────────────────────────────────────────────────────────

    private function formatSalary(Jnf $jnf): array
    {
        $wizard = is_array($jnf->wizard_form_data) ? $jnf->wizard_form_data : [];
        $wizardSalary = is_array($wizard['salary'] ?? null) ? $wizard['salary'] : [];
        $currency = $jnf->currency_type ?: ($wizardSalary['currency'] ?? 'INR');
        $programs = ($jnf->allowedPrograms ?? collect())->map(function ($ap) use ($currency) {
            $sal = $ap->salaryDetail;
            $displayName = $ap->display_name
                ?? $ap->programDepartmentMap?->display_name
                ?? (($ap->programDepartmentMap?->program?->name ?? '') . ' - ' . ($ap->programDepartmentMap?->department?->name ?? ''));

            if (empty(trim($displayName)) || $displayName === ' - ') {
                $displayName = "Program #{$ap->id}";
            }

            return [
                'program'          => $displayName,
                'ctc'              => $sal ? $this->formatCurrency($sal->ctc_per_annum, $currency) : 'N/A',
                'base_salary'      => $sal ? $this->formatCurrency($sal->base_salary_per_annum, $currency) : 'N/A',
                'monthly_fixed'    => $sal ? $this->formatCurrency($sal->monthly_fixed_salary, $currency) : 'N/A',
                'joining_bonus'    => $sal ? $this->formatCurrency($sal->one_time_bonus, $currency) : 'N/A',
                'retention_bonus'  => $sal ? $this->formatCurrency($sal->retention_bonus, $currency) : 'N/A',
                'esops'            => $sal ? $this->formatCurrency($sal->esops, $currency) : 'N/A',
                'additional_info'  => $sal->salary_additional_info ?? null,
            ];
        })->toArray();

        if (empty($programs)) {
            $rows = is_array($wizardSalary['rows'] ?? null) ? $wizardSalary['rows'] : [];
            foreach ($rows as $program => $row) {
                if (!is_array($row)) {
                    continue;
                }
                $programs[] = [
                    'program' => $program === 'all' ? 'All Programs' : (string) $program,
                    'ctc' => $this->formatCurrency($row['ctc'] ?? null, $currency),
                    'base_salary' => $this->formatCurrency($row['base'] ?? null, $currency),
                    'monthly_fixed' => $this->formatCurrency($row['takehome'] ?? null, $currency),
                    'joining_bonus' => 'N/A',
                    'retention_bonus' => 'N/A',
                    'esops' => 'N/A',
                    'additional_info' => null,
                ];
            }
        }

        return [
            'currency' => $currency,
            'programs' => $programs,
        ];
    }

    // ─── ELIGIBILITY ─────────────────────────────────────────────────────────────

    private function formatEligibility(Jnf $jnf): array
    {
        $rule = $jnf->eligibilityRule;

        $genders = ($jnf->allowedGenders ?? collect())->map(function ($g) {
            $code = $g->gender_code ?? 'All';
            return ucfirst($code);
        })->toArray();

        $programs = ($jnf->allowedPrograms ?? collect())->map(function ($ap) {
            return $ap->display_name
                ?? $ap->programDepartmentMap?->display_name
                ?? (($ap->programDepartmentMap?->program?->name ?? '') . ' - ' . ($ap->programDepartmentMap?->department?->name ?? ''));
        })->filter(fn($v) => !empty(trim($v)) && $v !== ' - ')->toArray();

        $wizard = EligibilityWizardJson::parse($rule?->additional_text);

        return [
            'min_cgpa'               => $rule?->min_cgpa ?? 'N/A',
            'max_backlogs_allowed'   => $rule?->max_backlogs_allowed ?? 'N/A',
            'active_backlogs_allowed'=> $rule ? ($rule->active_backlogs_allowed ? 'Yes' : 'No') : 'N/A',
            'min_class_10_percent'   => $rule?->min_class_10_percent ? ($rule->min_class_10_percent . '%') : 'N/A',
            'min_class_12_percent'   => $rule?->min_class_12_percent ? ($rule->min_class_12_percent . '%') : 'N/A',
            'additional_text'        => $wizard['is_matrix'] ? null : ($wizard['plain_text'] ?? $rule?->additional_text),
            'wizard'                 => $wizard,
            'allowed_genders'        => $genders,
            'allowed_programs'       => $programs,
        ];
    }

    // ─── SELECTION PROCESS ───────────────────────────────────────────────────────

    private function formatSelection(Jnf $jnf): array
    {
        $rounds = ($jnf->selectionRounds ?? collect())
            ->sortBy('round_order')
            ->map(function ($r) {
                return [
                    'order'          => $r->round_order ?? '—',
                    'type'           => $r->round_type ?: 'N/A',
                    'mode'           => ucfirst($r->mode ?? 'N/A'),
                    'description'    => $r->description ?: 'N/A',
                    'duration'       => $r->duration_minutes ? ($r->duration_minutes . ' min') : 'N/A',
                    'is_elimination' => $r->is_elimination_round ?? false,
                ];
            })->values()->toArray();

        return $rounds;
    }

    // ─── BOND ────────────────────────────────────────────────────────────────────

    private function formatBond(Jnf $jnf): array
    {
        return [
            'required'       => $jnf->bond_required ? 'Yes' : 'No',
            'duration_months'=> $jnf->bond_duration_months ? ($jnf->bond_duration_months . ' months') : 'N/A',
            'details'        => $jnf->bond_details ?: 'N/A',
        ];
    }

    // ─── ADDITIONAL ──────────────────────────────────────────────────────────────

    private function formatAdditional(Jnf $jnf): array
    {
        return [
            'additional_details' => $jnf->additional_details ?: null,
            'admin_notes'        => $jnf->admin_notes ?: null,
        ];
    }

    // ─── HELPERS ─────────────────────────────────────────────────────────────────

    private function formatCurrency($value, string $currency = 'INR'): string
    {
        if ($value === null || $value === '') {
            return 'N/A';
        }

        if (!is_numeric($value)) {
            return 'N/A';
        }

        $num = (float) $value;

        $symbol = match ($currency) {
            'INR' => '₹',
            'USD' => '$',
            'EUR' => '€',
            'GBP' => '£',
            default => $currency . ' ',
        };

        // Format as LPA for INR if >= 100000
        if ($currency === 'INR' && $num >= 100000) {
            return $symbol . number_format($num / 100000, 2) . ' LPA';
        }

        return $symbol . number_format($num, 0);
    }
}
