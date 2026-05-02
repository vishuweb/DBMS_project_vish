/**
 * Per-step validation for JNF wizard (Save & Continue).
 * fieldErrors: keyed for inline helperText; general: section-level messages.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[\d\s\-+()]{10,20}$/;

export type JnfStepValidationResult = {
  fieldErrors: Record<string, string>;
  general: string[];
};

function pushErr(
  fieldErrors: Record<string, string>,
  key: string,
  msg: string,
  overwrite = false
) {
  if (!overwrite && fieldErrors[key]) return;
  fieldErrors[key] = msg;
}

function parseNum(raw: string): number | null {
  const t = raw.trim();
  if (t === '') return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

function hasEligibilitySelection(el: unknown): boolean {
  if (!el || typeof el !== 'object') return false;
  const e = el as Record<string, Record<string, { selected?: boolean }>>;
  for (const key of ['btech', 'mtech', 'msc', 'mba']) {
    const map = e[key];
    if (!map) continue;
    for (const branch of Object.values(map)) {
      if (branch?.selected) return true;
    }
  }
  return false;
}

function validateEligibilityBranches(
  el: unknown,
  fieldErrors: Record<string, string>,
  general: string[]
) {
  if (!el || typeof el !== 'object') {
    general.push('Select at least one eligible branch or programme.');
    return;
  }
  const e = el as Record<string, Record<string, { selected?: boolean; min_cgpa?: string; max_backlogs?: string }>>;
  const sections = ['btech', 'mtech', 'msc', 'mba'] as const;

  if (!hasEligibilitySelection(el)) {
    general.push('Select at least one eligible branch or programme.');
  }

  for (const sec of sections) {
    const map = e[sec];
    if (!map) continue;
    for (const [branch, row] of Object.entries(map)) {
      if (!row?.selected) continue;
      const cgpaKey = `elig.${sec}.${branch}.min_cgpa`;
      const backlogKey = `elig.${sec}.${branch}.max_backlogs`;
      const cgpaRaw = String(row.min_cgpa ?? '').trim();
      const backlogRaw = String(row.max_backlogs ?? '').trim();

      if (!cgpaRaw) {
        pushErr(fieldErrors, cgpaKey, 'This field is mandatory.');
      } else {
        const n = parseNum(cgpaRaw);
        if (n === null) pushErr(fieldErrors, cgpaKey, 'Enter a valid number.');
        else if (n < 0 || n > 10) pushErr(fieldErrors, cgpaKey, 'CGPA must be between 0 and 10.');
      }

      if (!backlogRaw) {
        pushErr(fieldErrors, backlogKey, 'This field is mandatory.');
      } else {
        const bi = parseInt(backlogRaw, 10);
        if (Number.isNaN(bi)) {
          pushErr(fieldErrors, backlogKey, 'Enter a valid whole number.');
        } else if (bi < 0 || bi > 99) {
          pushErr(fieldErrors, backlogKey, 'Enter a value between 0 and 99.');
        }
      }
    }
  }
}

function validateSalary(
  formData: Record<string, unknown>,
  fieldErrors: Record<string, string>
) {
  const salary = formData.salary as
    | {
        currency?: string;
        same_for_all?: boolean;
        rows?: Record<string, { ctc?: string; base?: string; takehome?: string }> & { all?: { ctc?: string; base?: string; takehome?: string } };
        gross_salary?: string;
        ctc_breakup?: string;
        pdf_only?: boolean;
        pdf_file?: string;
      }
    | undefined;

  if (salary?.pdf_only) {
    if (!salary.pdf_file) {
      pushErr(fieldErrors, 'salary.pdf_file', 'Please attach a PDF document.');
    }
    return;
  }

  if (!salary?.currency?.trim()) {
    pushErr(fieldErrors, 'salary.currency', 'This field is mandatory.');
  }

  const sameAll = salary?.same_for_all !== false;
  const rows = salary?.rows;
  const programmeKeys = sameAll ? ['all'] : ['UG (B.Tech/Dual)', 'PG - M.Tech', 'PG - M.Sc', 'MBA'];

  for (const prog of programmeKeys) {
    const row = rows?.[prog as keyof typeof rows] as { ctc?: string; base?: string; takehome?: string } | undefined;
    for (const field of ['ctc', 'base', 'takehome'] as const) {
      const key = `salary.row.${prog}.${field}`;
      const raw = String(row?.[field] ?? '').trim();
      if (!raw) {
        pushErr(fieldErrors, key, 'This field is mandatory.');
        continue;
      }
      const n = parseNum(raw);
      if (n === null || n < 0) {
        pushErr(fieldErrors, key, 'Enter a valid non-negative amount.');
      }
    }
  }

  const gross = String(salary?.gross_salary ?? '').trim();
  if (!gross) {
    pushErr(fieldErrors, 'salary.gross_salary', 'This field is mandatory.');
  } else {
    const n = parseNum(gross);
    if (n === null || n < 0) pushErr(fieldErrors, 'salary.gross_salary', 'Enter a valid non-negative amount.');
  }

  const breakup = String(salary?.ctc_breakup ?? '').trim();
  if (!breakup) {
    pushErr(fieldErrors, 'salary.ctc_breakup', 'This field is mandatory.');
  } else if (breakup.length < 5) {
    pushErr(fieldErrors, 'salary.ctc_breakup', 'Please provide a more detailed CTC breakup.');
  }
}

export function validateJnfStep(
  step: number,
  formData: Record<string, unknown>
): JnfStepValidationResult {
  const fieldErrors: Record<string, string> = {};
  const general: string[] = [];

  switch (step) {
    case 0: {
      const prefix = String(formData.prefix ?? '').trim();
      if (!prefix) pushErr(fieldErrors, 'prefix', 'This field is mandatory.');

      const contact = String(formData.contact_name ?? '').trim();
      if (!contact) pushErr(fieldErrors, 'contact_name', 'This field is mandatory.');

      const title = String(formData.job_title ?? '').trim();
      if (!title) pushErr(fieldErrors, 'job_title', 'This field is mandatory.');

      const domain = String(formData.domain ?? '').trim();
      if (!domain) pushErr(fieldErrors, 'domain', 'This field is mandatory.');

      const place = String(formData.place_of_posting ?? '').trim();
      if (!place) pushErr(fieldErrors, 'place_of_posting', 'This field is mandatory.');

      const jm = String(formData.joining_month ?? '').trim();
      if (!jm) pushErr(fieldErrors, 'joining_month', 'This field is mandatory.');

      const jt = String(formData.job_type ?? '').trim();
      if (!jt) pushErr(fieldErrors, 'job_type', 'This field is mandatory.');

      const loc = String(formData.location_mode ?? '').trim();
      if (!loc) pushErr(fieldErrors, 'location_mode', 'This field is mandatory.');

      const skills = formData.skills;
      if (!Array.isArray(skills) || skills.length === 0) {
        pushErr(fieldErrors, 'skills', 'Add at least one skill.');
      }

      const jd = String(formData.job_description ?? '').trim();
      if (!jd) pushErr(fieldErrors, 'job_description', 'This field is mandatory.');

      const onboard = String(formData.onboarding ?? '').trim();
      if (!onboard) pushErr(fieldErrors, 'onboarding', 'This field is mandatory.');

      const email = String(formData.contact_email ?? '').trim();
      if (email && !EMAIL_RE.test(email)) pushErr(fieldErrors, 'contact_email', 'Enter a valid email address.');

      const phone = String(formData.contact_phone ?? '').trim();
      if (phone && !PHONE_RE.test(phone)) pushErr(fieldErrors, 'contact_phone', 'Enter a valid phone number (10+ digits).');

      const reg = String(formData.registration_link ?? '').trim();
      if (reg) {
        try {
          // eslint-disable-next-line no-new
          new URL(reg);
        } catch {
          pushErr(fieldErrors, 'registration_link', 'Registration link must be a valid URL.');
        }
      }
      break;
    }
    case 1: {
      validateEligibilityBranches(formData.eligibility, fieldErrors, general);
      break;
    }
    case 2: {
      validateSalary(formData, fieldErrors);
      break;
    }
    case 3: {
      const sel = formData.selection as Record<string, unknown> | undefined;
      if (!sel || typeof sel !== 'object') {
        general.push('Fill in the selection process details.');
        break;
      }
      const stages = sel.stages as Record<string, boolean> | undefined;
      const anyStage = stages && Object.values(stages).some(Boolean);
      if (!anyStage) {
        pushErr(fieldErrors, 'selection.stages', 'Enable at least one recruitment stage.');
      }

      const tm = String(sel.team_members ?? '').trim();
      const rooms = String(sel.rooms_required ?? '').trim();
      if (tm && Number.isNaN(Number(tm))) pushErr(fieldErrors, 'selection.team_members', 'Must be a number.');
      if (rooms && Number.isNaN(Number(rooms))) pushErr(fieldErrors, 'selection.rooms_required', 'Must be a number.');
      break;
    }
    default:
      break;
  }

  return { fieldErrors, general };
}

export function hasValidationErrors(result: JnfStepValidationResult): boolean {
  return result.general.length > 0 || Object.keys(result.fieldErrors).length > 0;
}
