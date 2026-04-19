/**
 * Maps multi-step wizard formData to the Laravel JNF store/finalize payload shape.
 */

function parseDurationMinutes(raw: string | undefined): number | null {
  if (!raw || typeof raw !== 'string') return null;
  const n = parseInt(raw.replace(/\D/g, ''), 10);
  return Number.isFinite(n) ? n : null;
}

type RoundInput = {
  type?: string;
  mode?: string;
  duration?: string;
  description?: string;
};

function pushTestRounds(out: Record<string, unknown>[], rounds: RoundInput[] | undefined, fallbackType: string) {
  if (!Array.isArray(rounds)) return;
  rounds.forEach((r) => {
    out.push({
      round_type: r.type || fallbackType,
      mode: r.mode ?? null,
      description: [r.description, r.duration ? `Duration: ${r.duration}` : ''].filter(Boolean).join(' · ') || null,
      duration_minutes: parseDurationMinutes(r.duration),
      is_elimination_round: false,
    });
  });
}

/**
 * Convert Selection tab state → selection_rounds[] expected by JnfController.
 */
export function buildSelectionRoundsFromWizard(
  selection: Record<string, unknown> | undefined
): Record<string, unknown>[] {
  if (!selection || typeof selection !== 'object') return [];

  const out: Record<string, unknown>[] = [];
  const stages = selection.stages as Record<string, boolean> | undefined;

  if (stages?.['Pre-Placement Talk (PPT)']) {
    out.push({
      round_type: 'Pre-Placement Talk',
      mode: (selection.ppt_mode as string) || 'Online',
      description: 'Company presentation',
      is_elimination_round: false,
    });
  }

  if (stages?.['Resume Shortlisting'] && selection.resume_shortlist_basis) {
    out.push({
      round_type: 'Resume Shortlisting',
      mode: null,
      description: String(selection.resume_shortlist_basis),
      is_elimination_round: false,
    });
  }

  if (stages?.['Online / Written Test']) {
    pushTestRounds(out, selection.test_rounds as RoundInput[] | undefined, 'Written Test');
  }

  if (stages?.['Group Discussion']) {
    out.push({
      round_type: 'Group Discussion',
      mode: (selection.gd_mode as string) || 'Offline',
      description: selection.gd_duration ? `GD duration: ${selection.gd_duration} min` : null,
      duration_minutes: parseDurationMinutes(String(selection.gd_duration ?? '')),
      is_elimination_round: false,
    });
  }

  if (stages?.['Technical Interview'] || stages?.['Personal / HR Interview']) {
    pushTestRounds(out, selection.interview_rounds as RoundInput[] | undefined, 'Interview');
  }

  return out;
}

/**
 * Wizard eligibility (branch matrices) does not match EligibilityRule columns.
 * Persist as JSON in additional_text; backend only uses fillable keys.
 */
export function buildEligibilityForApi(
  eligibility: unknown
): Record<string, unknown> | null {
  if (eligibility == null) return null;
  if (typeof eligibility === 'object') {
    return {
      additional_text: JSON.stringify(eligibility),
    };
  }
  return null;
}
