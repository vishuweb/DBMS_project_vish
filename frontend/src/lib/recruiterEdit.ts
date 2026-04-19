/**
 * Recruiter may open the wizard while draft, after CDC revert, or for one
 * self-service revision while status is submitted (until `recruiter_self_edit_consumed`).
 */

export function canOpenRecruiterWizard(
  status: string | undefined,
  recruiterSelfEditConsumed: boolean | undefined
): boolean {
  const st = String(status ?? '');
  if (st === 'draft' || st === 'reverted') return true;
  if (st === 'submitted' || st === 'pending') {
    return recruiterSelfEditConsumed !== true;
  }
  return false;
}
