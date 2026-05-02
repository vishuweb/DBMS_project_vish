'use client';

import { useState, useEffect } from 'react';
import {
  Box, Grid, TextField, Typography, Button, Divider, Paper,
  FormControlLabel, Checkbox, Chip, Alert, CircularProgress,
  Collapse, Avatar, Tooltip,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import GavelIcon from '@mui/icons-material/Gavel';
import SendIcon from '@mui/icons-material/Send';
import EditIcon from '@mui/icons-material/Edit';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import SchoolIcon from '@mui/icons-material/School';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import api from '@/lib/api';
import FormPreviewDialog from '@/components/shared/FormPreviewDialog';
import {
  buildEligibilityForApi,
  buildSelectionRoundsFromWizard,
} from '@/lib/buildJnfApiPayload';

interface Props {
  formData: Record<string, unknown>;
  updateForm: (data: Record<string, unknown>) => void;
  onNext?: (patch?: Record<string, unknown>) => void | Promise<void>;
  onBack: () => void;
  infId?: number | null;
  onSaveDraft?: (patch?: Record<string, unknown>) => void | Promise<void>;
  fieldErrors?: Record<string, string>;
  onEditStep?: (step: number) => void;
}

const DECLARATIONS = [
  {
    key: 'aipc',
    text: "I/We agree to abide by the AIPC (Association of Indian Placement Coordinators) guidelines and the institute's placement policy during the entire recruitment process.",
  },
  {
    key: 'timeline',
    text: "I/We acknowledge that shortlisting decisions must be communicated within 24–48 hours of receiving candidate applications, as per the institute's recruitment norms.",
  },
  {
    key: 'accuracy',
    text: 'I/We confirm that all information provided in this Internship Notification Form (INF) is accurate, complete, and will be updated promptly in case of any changes.',
  },
  {
    key: 'consent_share',
    text: 'I/We consent to the sharing of relevant company and internship profile data with authorised placement support agencies and partner institutes.',
  },
  {
    key: 'nirf',
    text: 'I/We consent to the use of aggregated placement data for NIRF and RTI reporting purposes.',
  },
  {
    key: 'cdc_results',
    text: 'Results will be shared to CDC and not directly to students.',
  },
];

const SUMMARY_SECTIONS = [
  { label: 'Internship Profile', icon: <WorkOutlineIcon sx={{ fontSize: 16 }} />, color: '#7d0000' },
  { label: 'Eligibility & Courses', icon: <SchoolIcon sx={{ fontSize: 16 }} />, color: '#7c3aed' },
  { label: 'Stipend Details', icon: <AttachMoneyIcon sx={{ fontSize: 16 }} />, color: '#0891b2' },
  { label: 'Selection Process', icon: <HowToRegIcon sx={{ fontSize: 16 }} />, color: '#16a34a' },
];

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '8px',
    '&:hover fieldset': { borderColor: '#8A0303' },
    '&.Mui-focused fieldset': { borderColor: '#7d0000' },
  },
};

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, mb: 2 }}>
      <Box sx={{ width: 4, height: 20, bgcolor: '#7d0000', borderRadius: '2px', mt: 0.3 }} />
      <Box>
        <Typography fontWeight={700} fontSize={15} color="#1e293b">{title}</Typography>
        {subtitle && <Typography variant="caption" color="text.secondary">{subtitle}</Typography>}
      </Box>
      <Divider sx={{ flex: 1, alignSelf: 'center', ml: 1 }} />
    </Box>
  );
}

export default function InfDeclarationTab({ formData, updateForm, onBack, infId, onSaveDraft, onEditStep }: Props) {
  const [checks, setChecks] = useState<Record<string, boolean>>(
    Object.fromEntries(DECLARATIONS.map(d => [d.key, false]))
  );
  const [signatoryName, setSignatoryName] = useState('');
  const [signatoryDesignation, setSignatoryDesignation] = useState('');
  const [signatoryDate, setSignatoryDate] = useState('');
  const [typedSignature, setTypedSignature] = useState('');

  useEffect(() => {
    setSignatoryDate(new Date().toISOString().split('T')[0]);
  }, []);

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [mailSent, setMailSent] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showFullPreview, setShowFullPreview] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const allChecked = DECLARATIONS.every(d => checks[d.key]);
  const allFilled = signatoryName && signatoryDesignation && signatoryDate && typedSignature;
  const canSubmit = allChecked && !!allFilled;

  const handleCheck = (key: string) => setChecks(prev => ({ ...prev, [key]: !prev[key] }));

  const handleSubmit = async () => {
    setSubmitting(true);
    setSubmitError('');

    const declarationData = {
      checks,
      signatory_name: signatoryName,
      signatory_designation: signatoryDesignation,
      signatory_date: signatoryDate,
      typed_signature: typedSignature,
    };
    updateForm({ declaration: declarationData });

    let companyId: number | null = null;
    try {
      const u = JSON.parse(localStorage.getItem('user') || '{}');
      companyId = u?.company_id ?? null;
    } catch { /* ignore */ }

    if (!companyId) {
      setSubmitError('Could not determine your company. Please log out and log back in.');
      setSubmitting(false);
      return;
    }

    const fd: Record<string, unknown> = { ...formData, declaration: declarationData };

    if (!String(fd.contact_name ?? '').trim()) {
      setSubmitError('Contact person name is required. Go back to Internship Profile and fill it in.');
      setSubmitting(false);
      return;
    }

    const selectionObj = fd.selection as Record<string, unknown> | undefined;
    const roundsFromWizard = buildSelectionRoundsFromWizard(selectionObj);
    const selectionRounds =
      Array.isArray(fd.selection_rounds) && (fd.selection_rounds as unknown[]).length > 0
        ? (fd.selection_rounds as Record<string, unknown>[])
        : roundsFromWizard;

    const eligibilityPayload =
      buildEligibilityForApi(fd.eligibility) ?? (fd.eligibility as Record<string, unknown> | null);

    const stip = fd.stipend as Record<string, unknown> | undefined;

    const numOrNull = (v: unknown): number | null => {
      if (v === '' || v === undefined || v === null) return null;
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    };

    const payload: Record<string, unknown> = {
      company_id: companyId,
      contact_name: String(fd.contact_name ?? '').trim(),
      designation: fd.designation || fd.job_title || 'N/A',
      department_function: fd.domain || 'N/A',
      internship_type: fd.internship_type || 'Summer',
      duration_weeks: fd.duration_weeks ? Number(fd.duration_weeks) : null,
      start_date: fd.start_date || null,
      recruitment_cycle: '2024-25',
      job_description: fd.job_description ?? '',
      responsibilities: fd.responsibilities ?? '',
      skills_required: Array.isArray(fd.skills)
        ? (fd.skills as string[]).join(', ')
        : (fd.skills ?? ''),
      location_type: (() => {
        const m = ((fd.location_mode as string) || 'Onsite').toLowerCase();
        if (m === 'onsite') return 'in_office';
        if (m === 'remote') return 'remote';
        if (m === 'hybrid') return 'hybrid';
        return 'in_office';
      })(),
      location_text: fd.place_of_posting ?? '',
      min_recruits: numOrNull(fd.min_hires),
      max_recruits: numOrNull(fd.expected_hires),
      currency_type: (stip?.currency as string) ?? 'INR (₹)',
      stipend_monthly: stip?.stipend_monthly ? Number(stip.stipend_monthly) : null,
      stipend_breakup: stip?.stipend_breakup ?? null,
      ppo_available: stip?.ppo_available ?? false,
      ppo_details: stip?.ppo_details ?? null,
      ppo_ctc: stip?.ppo_ctc ? Number(stip.ppo_ctc) : null,
      additional_details: fd.additional_info ?? null,
      status: 'submitted',
      eligibility: eligibilityPayload,
      allowed_genders: [fd.gender_filter ?? 'All'],
      allowed_programs: Array.isArray(fd.allowed_programs) ? fd.allowed_programs : [],
      selection_rounds: selectionRounds,
      wizard_form_data: fd,
    };

    try {
      let mailOk = false;
      if (infId) {
        const res = await api.post(`/infs/${infId}/finalize`, payload);
        mailOk = res.data?.mail_sent === true;
      } else {
        const res = await api.post('/infs', payload);
        mailOk = res.data?.mail_sent === true;
      }
      setMailSent(mailOk);
      setSubmitting(false);
      setSubmitted(true);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string; error?: string; errors?: Record<string, string[]> } } };
      const data = axiosErr?.response?.data;
      let errorMsg =
        data?.error
          ? `${data?.message ?? 'Error'}: ${data.error}`
          : (data?.message ?? 'Submission failed. Please try again.');

      const validationErrs = data?.errors;
      if (validationErrs) {
        errorMsg += ' — ' + Object.values(validationErrs).flat().join(' | ');
      }

      setSubmitError(errorMsg);
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <Box sx={{ textAlign: 'center', py: 6 }}>
        <Box sx={{
          width: 80, height: 80, borderRadius: '50%',
          background: 'linear-gradient(135deg, #16a34a, #22c55e)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          mx: 'auto', mb: 3,
          boxShadow: '0 8px 24px rgba(22,163,74,0.3)',
        }}>
          <CheckCircleIcon sx={{ fontSize: 44, color: '#fff' }} />
        </Box>
        <Typography variant="h5" fontWeight={800} color="#16a34a" mb={1}>
          INF Submitted Successfully!
        </Typography>
        <Typography color="text.secondary" mb={3} sx={{ maxWidth: 460, mx: 'auto' }}>
          Your Internship Notification Form has been submitted. The CDC team will review and revert within 2–3 working days.
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap', mb: 1 }}>
          <Chip
            icon={<CheckCircleIcon />}
            label="Submission confirmed"
            sx={{ bgcolor: '#dcfce7', color: '#16a34a', fontWeight: 700, px: 1 }}
          />
          {mailSent ? (
            <Chip
              icon={<CheckCircleIcon />}
              label="Confirmation email sent to company official email"
              sx={{ bgcolor: '#eff6ff', color: '#1d4ed8', fontWeight: 600, px: 1 }}
            />
          ) : (
            <Chip
              label="Email not sent — check Profile (Official Email) and server mail settings"
              sx={{ bgcolor: '#fef3c7', color: '#92400e', fontWeight: 600, px: 1 }}
            />
          )}
        </Box>
        <Button
          variant="contained" href="/dashboard"
          sx={{
            mt: 4, borderRadius: '12px', px: 4, fontWeight: 700,
            background: 'linear-gradient(90deg,#7d0000,#4a0000)',
            boxShadow: '0 4px 14px rgba(30,64,175,0.3)', textTransform: 'none',
          }}
        >
          Return to Dashboard
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <SectionHeader title="Preview Your Submission" subtitle="Review all sections before final declaration" />
      <Paper elevation={0} sx={{ border: '1px solid rgba(0,0,0,0.08)', borderRadius: '16px', overflow: 'hidden', mb: 3 }}>
        <Box
          sx={{ px: 2.5, py: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', bgcolor: '#f8fafc', cursor: 'pointer', '&:hover': { bgcolor: '#f1f5f9' } }}
          onClick={() => setShowPreview(o => !o)}
        >
          <Typography fontWeight={700} fontSize={14} color="#1e293b">📋 Full Form Summary</Typography>
          <Button size="small" variant="outlined"
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '8px', fontSize: 12, borderColor: '#e2e8f0', color: '#64748b' }}>
            {showPreview ? 'Hide Preview' : 'Show Preview'}
          </Button>
        </Box>
        <Collapse in={showPreview}>
          <Divider />
          <Box sx={{ p: 2.5 }}>
            <Grid container spacing={2}>
              {SUMMARY_SECTIONS.map(({ label, icon, color }, idx) => (
                <Grid size={{ xs: 12, sm: 6 }} key={label}>
                  <Paper elevation={0} sx={{
                    border: `1px solid ${color}30`, borderRadius: '12px', p: 2,
                    display: 'flex', alignItems: 'flex-start', gap: 1.5,
                    bgcolor: `${color}08`,
                  }}>
                    <Avatar sx={{ bgcolor: color, width: 32, height: 32 }}>{icon}</Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography fontWeight={700} fontSize={13} color="#1e293b" mb={0.3}>{label}</Typography>
                      <Chip
                        icon={<CheckCircleIcon sx={{ fontSize: '14px !important' }} />}
                        label="Filled" size="small"
                        sx={{ bgcolor: '#dcfce7', color: '#16a34a', fontWeight: 600, fontSize: 10, height: 18 }}
                      />
                    </Box>
                    <Button size="small" startIcon={<EditIcon />}
                      onClick={() => onEditStep && onEditStep(idx)}
                      sx={{ textTransform: 'none', fontWeight: 600, fontSize: 11, color, whiteSpace: 'nowrap' }}>
                      Edit
                    </Button>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Box>
        </Collapse>
      </Paper>

      <SectionHeader title="Declarations & Consent" subtitle="All declarations must be accepted before submission" />
      <Box sx={{ mb: 3 }}>
        {DECLARATIONS.map((d, i) => (
          <Paper key={d.key} elevation={0} sx={{
            border: '1px solid', borderRadius: '12px', px: 2.5, py: 2, mb: 1.5,
            borderColor: checks[d.key] ? '#7d000040' : 'rgba(0,0,0,0.08)',
            bgcolor: checks[d.key] ? '#f0f4ff' : 'transparent',
            transition: 'all 0.2s',
          }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={checks[d.key]}
                  onChange={() => handleCheck(d.key)}
                  sx={{ '&.Mui-checked': { color: '#7d0000' }, alignSelf: 'flex-start', mt: 0.3 }}
                />
              }
              label={
                <Typography fontSize={13} lineHeight={1.6}
                  color={checks[d.key] ? '#1e293b' : '#64748b'}
                  fontWeight={checks[d.key] ? 500 : 400}>
                  <Box component="span" sx={{ fontWeight: 700, color: '#7d0000', mr: 0.5, fontSize: 11 }}>
                    {String(i + 1).padStart(2, '0')}
                  </Box>
                  {d.text}
                </Typography>
              }
              sx={{ m: 0, alignItems: 'flex-start' }}
            />
          </Paper>
        ))}
      </Box>

      {!allChecked && (
        <Alert severity="warning" sx={{ borderRadius: '10px', mb: 3, fontSize: 13 }}>
          Please accept all declarations above to proceed with submission.
        </Alert>
      )}

      <SectionHeader title="Authorised Signatory Details" subtitle="Self-declaration by the authorised representative" />
      <Paper elevation={0} sx={{
        border: '1px solid rgba(0,0,0,0.1)', borderRadius: '16px', p: 3, mb: 3,
        background: 'linear-gradient(135deg, #f8fafc, #f0f4ff)',
      }}>
        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField fullWidth label="Authorised Signatory Name *"
              placeholder="Full name of the authorised representative"
              value={signatoryName} onChange={e => setSignatoryName(e.target.value)} sx={fieldSx} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField fullWidth label="Designation *"
              placeholder="e.g. Head of HR / Talent Acquisition Manager"
              value={signatoryDesignation} onChange={e => setSignatoryDesignation(e.target.value)} sx={fieldSx} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField fullWidth label="Date *" type="date"
              value={signatoryDate} onChange={e => setSignatoryDate(e.target.value)}
              sx={fieldSx} InputLabelProps={{ shrink: true }} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField fullWidth label="Typed Signature *"
              placeholder="Type your full name as signature"
              value={typedSignature} onChange={e => setTypedSignature(e.target.value)}
              sx={{
                ...fieldSx,
                '& .MuiInputBase-input': { fontFamily: 'cursive', fontSize: 18, color: '#7d0000', letterSpacing: 1 },
              }}
              helperText="Your typed name acts as your digital signature"
            />
          </Grid>
        </Grid>

        {typedSignature && (
          <Box sx={{ mt: 2, p: 2, bgcolor: '#fff', borderRadius: '10px', border: '1px solid #e0e7ff', textAlign: 'center' }}>
            <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>Digital Signature Preview</Typography>
            <Typography sx={{ fontFamily: 'cursive', fontSize: 22, color: '#7d0000', letterSpacing: 1 }}>
              {typedSignature}
            </Typography>
            <Divider sx={{ mt: 1 }} />
            <Typography variant="caption" color="text.secondary">
              {signatoryDesignation || 'Designation'} &middot; {new Date(signatoryDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
            </Typography>
          </Box>
        )}
      </Paper>

      <Alert severity="info" icon={<GavelIcon />} sx={{ borderRadius: '10px', mb: 3, fontSize: 13 }}>
        By submitting this form you agree to our{' '}
        <Box component="a" href="#" sx={{ color: '#7d0000', fontWeight: 700, cursor: 'pointer' }}>Recruiter Policy</Box>
        {' '}and the{' '}
        <Box component="a" href="#" sx={{ color: '#7d0000', fontWeight: 700, cursor: 'pointer' }}>AIPC Guidelines</Box>.
        Data shared with NIRF/RTI agencies will be anonymized and aggregated.
      </Alert>

      {submitError && (
        <Alert severity="error" sx={{ borderRadius: '10px', mb: 3, fontSize: 13 }}>
          {submitError}
        </Alert>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mt: 4, pt: 3, borderTop: '1px solid #f1f5f9' }}>
        <Button onClick={onBack} variant="outlined"
          sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600, px: 3, borderColor: '#e2e8f0', color: '#64748b' }}>
          ← Previous
        </Button>
        <Box sx={{ display: 'flex', gap: 1.5, ml: 'auto', flexWrap: 'wrap', alignItems: 'center' }}>
          {onSaveDraft && (
            <Button
              onClick={() => onSaveDraft({
                declaration: {
                  checks,
                  signatory_name: signatoryName,
                  signatory_designation: signatoryDesignation,
                  signatory_date: signatoryDate,
                  typed_signature: typedSignature,
                },
              })}
              variant="outlined"
              sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600, px: 3, borderColor: '#cbd5e1', color: '#475569' }}
            >
              Save draft
            </Button>
          )}
          <Tooltip title={!canSubmit ? 'Accept all declarations and fill signatory details first' : ''} arrow>
            <span>
              <Button
                onClick={() => setShowFullPreview(true)}
                disabled={!canSubmit || submitting}
                variant="contained"
                startIcon={<SendIcon />}
                sx={{
                  borderRadius: '10px', textTransform: 'none', fontWeight: 700, px: 4,
                  background: canSubmit ? 'linear-gradient(90deg,#16a34a,#22c55e)' : undefined,
                  boxShadow: canSubmit ? '0 4px 14px rgba(22,163,74,0.3)' : undefined,
                  '&:hover': canSubmit ? { background: 'linear-gradient(90deg,#15803d,#16a34a)' } : {},
                }}
              >
                Preview & Submit INF
              </Button>
            </span>
          </Tooltip>
        </Box>
      </Box>

      <FormPreviewDialog
        open={showFullPreview}
        onClose={() => setShowFullPreview(false)}
        onConfirmSubmit={() => {
          setShowFullPreview(false);
          handleSubmit();
        }}
        formData={formData}
        formType="inf"
        submitting={submitting}
      />
    </Box>
  );
}
