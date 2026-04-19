/**
 * Rebuild wizard `formData` when `wizard_form_data` was never stored (legacy rows)
 * or is empty after a submission — best-effort from API shape.
 */

function locationTypeToWizard(t: unknown): string {
  const s = String(t ?? '');
  if (s === 'remote') return 'Remote';
  if (s === 'hybrid') return 'Hybrid';
  return 'Onsite';
}

export function jnfApiToWizardForm(j: Record<string, unknown>): Record<string, unknown> {
  const existing = j.wizard_form_data;
  if (existing && typeof existing === 'object' && existing !== null && Object.keys(existing).length > 0) {
    return { ...(existing as Record<string, unknown>) };
  }

  const skillsRaw = j.skills_required;
  const skills =
    typeof skillsRaw === 'string'
      ? skillsRaw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

  let eligibility: unknown;
  const er = j.eligibility_rule as { additional_text?: string } | undefined;
  if (er?.additional_text) {
    try {
      eligibility = JSON.parse(er.additional_text);
    } catch {
      eligibility = undefined;
    }
  }

  const designation = (j.designation as string) || '';

  return {
    job_title: designation,
    designation,
    domain: j.department_function ?? '',
    recruitment_cycle: j.recruitment_cycle ?? '2024-25',
    job_description: j.job_description ?? '',
    responsibilities: j.responsibilities ?? '',
    skills,
    place_of_posting: j.location_text ?? '',
    location_mode: locationTypeToWizard(j.location_type),
    job_type: 'Full-time',
    min_hires: j.min_recruits ?? '',
    expected_hires: j.max_recruits ?? '',
    bond_details: j.bond_details ?? '',
    additional_info: j.additional_details ?? '',
    salary: { currency: (j.currency_type as string) || 'INR (₹)' },
    eligibility: eligibility ?? {},
    gender_filter: 'All',
    selection: {},
  };
}

export function infApiToWizardForm(inf: Record<string, unknown>): Record<string, unknown> {
  const existing = inf.wizard_form_data;
  if (existing && typeof existing === 'object' && existing !== null && Object.keys(existing).length > 0) {
    return { ...(existing as Record<string, unknown>) };
  }

  const skillsRaw = inf.skills_required;
  const skills =
    typeof skillsRaw === 'string'
      ? skillsRaw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

  let eligibility: unknown;
  const er = inf.eligibility_rule as { additional_text?: string } | undefined;
  if (er?.additional_text) {
    try {
      eligibility = JSON.parse(er.additional_text);
    } catch {
      eligibility = undefined;
    }
  }

  const designation = (inf.designation as string) || '';

  return {
    contact_name: inf.contact_name ?? '',
    designation,
    job_title: designation,
    domain: inf.department_function ?? '',
    internship_type: inf.internship_type ?? 'Summer',
    duration_weeks: inf.duration_weeks ?? '',
    start_date: inf.start_date ?? '',
    recruitment_cycle: inf.recruitment_cycle ?? '2024-25',
    job_description: inf.job_description ?? '',
    responsibilities: inf.responsibilities ?? '',
    skills,
    place_of_posting: inf.location_text ?? '',
    location_mode: locationTypeToWizard(inf.location_type),
    min_hires: inf.min_recruits ?? '',
    expected_hires: inf.max_recruits ?? '',
    additional_info: inf.additional_details ?? '',
    stipend: {
      currency: (inf.currency_type as string) || 'INR (₹)',
      stipend_monthly: inf.stipend_monthly ?? '',
      stipend_breakup: inf.stipend_breakup ?? '',
      ppo_available: inf.ppo_available ?? false,
      ppo_details: inf.ppo_details ?? '',
      ppo_ctc: inf.ppo_ctc ?? '',
    },
    eligibility: eligibility ?? {},
    gender_filter: 'All',
    selection: {},
  };
}
