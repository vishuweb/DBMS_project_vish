/**
 * Per-step validation for INF wizard (Save & Continue).
 * Reuses JNF steps 1 (eligibility) and 3 (selection) where identical.
 */

import {
  validateJnfStep,
  hasValidationErrors,
  type JnfStepValidationResult,
} from '@/lib/jnfStepSchemas';

export type InfStepValidationResult = JnfStepValidationResult;

function parseNum(raw: string): number | null {
  const t = raw.trim();
  if (t === '') return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

function pushErr(
  fieldErrors: Record<string, string>,
  key: string,
  msg: string,
  overwrite = false
) {
  if (!overwrite && fieldErrors[key]) return;
  fieldErrors[key] = msg;
}

function validateInfProfile(
  formData: Record<string, unknown>,
  fieldErrors: Record<string, string>
) {
  const contact = String(formData.contact_name ?? '').trim();
  if (!contact) pushErr(fieldErrors, 'contact_name', 'This field is mandatory.');

  const designation = String(formData.designation ?? '').trim();
  if (!designation) pushErr(fieldErrors, 'designation', 'This field is mandatory.');

  const domain = String(formData.domain ?? '').trim();
  if (!domain) pushErr(fieldErrors, 'domain', 'This field is mandatory.');

  const place = String(formData.place_of_posting ?? '').trim();
  if (!place) pushErr(fieldErrors, 'place_of_posting', 'This field is mandatory.');

  const loc = String(formData.location_mode ?? '').trim();
  if (!loc) pushErr(fieldErrors, 'location_mode', 'This field is mandatory.');

  const skills = formData.skills;
  if (!Array.isArray(skills) || skills.length === 0) {
    pushErr(fieldErrors, 'skills', 'Add at least one skill.');
  }

  const jd = String(formData.job_description ?? '').trim();
  if (!jd) pushErr(fieldErrors, 'job_description', 'This field is mandatory.');

  const dw = String(formData.duration_weeks ?? '').trim();
  if (!dw) {
    pushErr(fieldErrors, 'duration_weeks', 'This field is mandatory.');
  } else {
    const n = parseNum(dw);
    if (n === null || n < 1) pushErr(fieldErrors, 'duration_weeks', 'Enter a valid duration in weeks.');
  }
}

function validateInfStipend(
  formData: Record<string, unknown>,
  fieldErrors: Record<string, string>
) {
  const stipend = formData.stipend as
    | {
        currency?: string;
        same_for_all?: boolean;
        rows?: Record<string, { monthly_stipend?: string; total_stipend?: string }> & { all?: { monthly_stipend?: string; total_stipend?: string } };
        stipend_monthly?: string;
        stipend_breakup?: string;
        pdf_only?: boolean;
        pdf_file?: string;
      }
    | undefined;

  if (stipend?.pdf_only) {
    if (!stipend.pdf_file) {
      pushErr(fieldErrors, 'stipend.pdf_file', 'Please attach a PDF document.');
    }
    return;
  }

  if (!stipend?.currency?.trim()) {
    pushErr(fieldErrors, 'stipend.currency', 'This field is mandatory.');
  }

  const sameAll = stipend?.same_for_all !== false;
  const rows = stipend?.rows;
  const programmeKeys = sameAll ? ['all'] : ['UG (B.Tech/Dual)', 'PG - M.Tech', 'PG - M.Sc', 'MBA'];

  for (const prog of programmeKeys) {
    const row = rows?.[prog as keyof typeof rows] as { monthly_stipend?: string; total_stipend?: string } | undefined;
    const raw = String(row?.monthly_stipend ?? '').trim();
    const key = `stipend.row.${prog}.monthly_stipend`;
    if (!raw) {
      pushErr(fieldErrors, key, 'This field is mandatory.');
      continue;
    }
    const n = parseNum(raw);
    if (n === null || n < 0) {
      pushErr(fieldErrors, key, 'Enter a valid non-negative amount.');
    }
  }

  const base = String(stipend?.stipend_monthly ?? '').trim();
  if (!base) {
    pushErr(fieldErrors, 'stipend.stipend_monthly', 'This field is mandatory.');
  } else {
    const n = parseNum(base);
    if (n === null || n < 0) pushErr(fieldErrors, 'stipend.stipend_monthly', 'Enter a valid non-negative amount.');
  }

  const breakup = String(stipend?.stipend_breakup ?? '').trim();
  if (!breakup) {
    pushErr(fieldErrors, 'stipend.stipend_breakup', 'This field is mandatory.');
  } else if (breakup.length < 5) {
    pushErr(fieldErrors, 'stipend.stipend_breakup', 'Please provide a more detailed stipend breakup.');
  }
}

export function validateInfStep(
  step: number,
  formData: Record<string, unknown>
): InfStepValidationResult {
  if (step === 1) {
    return validateJnfStep(1, formData);
  }
  if (step === 3) {
    return validateJnfStep(3, formData);
  }

  const fieldErrors: Record<string, string> = {};
  const general: string[] = [];

  switch (step) {
    case 0:
      validateInfProfile(formData, fieldErrors);
      break;
    case 2:
      validateInfStipend(formData, fieldErrors);
      break;
    default:
      break;
  }

  return { fieldErrors, general };
}

export { hasValidationErrors };
