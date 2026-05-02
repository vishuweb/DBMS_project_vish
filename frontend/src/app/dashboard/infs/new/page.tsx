'use client';

import { useState, useCallback, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Box, Typography, Paper, Button, Stepper, Step, StepLabel, StepConnector,
  stepConnectorClasses, Chip, Alert, LinearProgress, Snackbar,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import Link from 'next/link';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import SchoolIcon from '@mui/icons-material/School';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import GavelIcon from '@mui/icons-material/Gavel';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import CircularProgress from '@mui/material/CircularProgress';
import DashboardLayout from '@/components/layout/DashboardLayout';
import InternshipProfileTab from '@/components/inf/InternshipProfileTab';
import EligibilityTab from '@/components/jnf/EligibilityTab';
import StipendTab from '@/components/inf/StipendTab';
import SelectionTab from '@/components/jnf/SelectionTab';
import InfDeclarationTab from '@/components/inf/InfDeclarationTab';
import api from '@/lib/api';
import { isStoredAdmin } from '@/lib/dashboardRole';
import { infApiToWizardForm } from '@/lib/wizardResume';
import { canOpenRecruiterWizard } from '@/lib/recruiterEdit';
import { validateInfStep, hasValidationErrors } from '@/lib/infStepSchemas';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

const STEPS = [
  { label: 'Internship Profile', icon: <WorkOutlineIcon /> },
  { label: 'Eligibility & Courses', icon: <SchoolIcon /> },
  { label: 'Stipend Details', icon: <AttachMoneyIcon /> },
  { label: 'Selection Process', icon: <HowToRegIcon /> },
  { label: 'Declaration & Submit', icon: <GavelIcon /> },
];

const ColorConnector = styled(StepConnector)(() => ({
  [`&.${stepConnectorClasses.alternativeLabel}`]: { top: 22 },
  [`&.${stepConnectorClasses.active}`]: {
    [`& .${stepConnectorClasses.line}`]: { backgroundImage: 'linear-gradient(90deg,#7d0000,#8A0303)' },
  },
  [`&.${stepConnectorClasses.completed}`]: {
    [`& .${stepConnectorClasses.line}`]: { backgroundImage: 'linear-gradient(90deg,#7d0000,#8A0303)' },
  },
  [`& .${stepConnectorClasses.line}`]: {
    height: 3, border: 0, backgroundColor: '#e2e8f0', borderRadius: 1,
  },
}));

const ColorStepIconRoot = styled('div')<{ ownerState: { active?: boolean; completed?: boolean } }>(
  ({ ownerState }) => ({
    background: ownerState.completed || ownerState.active
      ? 'linear-gradient(135deg,#7d0000,#8A0303)'
      : '#e2e8f0',
    zIndex: 1,
    color: ownerState.completed || ownerState.active ? '#fff' : '#94a3b8',
    width: 44,
    height: 44,
    display: 'flex',
    borderRadius: '50%',
    justifyContent: 'center',
    alignItems: 'center',
    boxShadow: ownerState.active ? '0 4px 14px rgba(125,0,0,0.35)' : 'none',
    transition: 'all 0.3s',
  }),
);

function ColorStepIcon({ active, completed, icon }: { active?: boolean; completed?: boolean; icon: React.ReactNode }) {
  const icons: Record<number, React.ReactNode> = {
    1: <WorkOutlineIcon sx={{ fontSize: 20 }} />,
    2: <SchoolIcon sx={{ fontSize: 20 }} />,
    3: <AttachMoneyIcon sx={{ fontSize: 20 }} />,
    4: <HowToRegIcon sx={{ fontSize: 20 }} />,
    5: <GavelIcon sx={{ fontSize: 20 }} />,
  };
  return (
    <ColorStepIconRoot ownerState={{ completed, active }}>
      {icons[Number(icon)]}
    </ColorStepIconRoot>
  );
}

function SaveIndicator({ status, lastSaved }: { status: SaveStatus; lastSaved: string }) {
  if (status === 'saving') {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
        <CircularProgress size={13} sx={{ color: '#f59e0b' }} />
        <Typography fontSize={12} color="#f59e0b" fontWeight={600}>Saving…</Typography>
      </Box>
    );
  }
  if (status === 'saved') {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
        <CheckCircleIcon sx={{ fontSize: 15, color: '#16a34a' }} />
        <Typography fontSize={12} color="#16a34a" fontWeight={600}>
          Saved {lastSaved ? `· ${lastSaved}` : ''}
        </Typography>
      </Box>
    );
  }
  if (status === 'error') {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
        <ErrorOutlineIcon sx={{ fontSize: 15, color: '#dc2626' }} />
        <Typography fontSize={12} color="#dc2626" fontWeight={600}>Save failed — see below</Typography>
      </Box>
    );
  }
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
      <CloudUploadIcon sx={{ fontSize: 15, color: '#94a3b8' }} />
      <Typography fontSize={12} color="#94a3b8" fontWeight={600}>Use Save draft anytime</Typography>
    </Box>
  );
}

function getCompanyId(): number | null {
  try {
    const u = JSON.parse(localStorage.getItem('user') || '{}');
    return u?.company_id ?? null;
  } catch {
    return null;
  }
}

function NewInfContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const idFromUrl = searchParams.get('id');

  useEffect(() => {
    // Admin uses this page to edit INFs
  }, [router]);

  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState<Record<string, unknown>>({});
  const [infId, setInfId] = useState<number | null>(null);
  const [infCompanyId, setInfCompanyId] = useState<number | null>(null);
  const [loadError, setLoadError] = useState('');
  const [loadingInf, setLoadingInf] = useState(!!idFromUrl);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [lastSaved, setLastSaved] = useState('');
  const [stepErrors, setStepErrors] = useState<string[]>([]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isRevertedEdit, setIsRevertedEdit] = useState(false);
  const [revertFeedback, setRevertFeedback] = useState<string | null>(null);
  const [isSubmittedOneRevision, setIsSubmittedOneRevision] = useState(false);
  const [tempDraftLoaded, setTempDraftLoaded] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error'>('success');
  const progressPct = Math.round((activeStep / (STEPS.length - 1)) * 100);

  const updateForm = useCallback((data: Record<string, unknown>) => {
    setFormData((prev) => ({ ...prev, ...data }));
  }, []);

  useEffect(() => {
    if (!idFromUrl) {
      setLoadingInf(false);
      (async () => {
        const companyId = getCompanyId();
        if (!companyId) {
          setTempDraftLoaded(true);
          return;
        }
        try {
          const res = await api.get('/wizard-temp-draft', {
            params: { company_id: companyId, form_type: 'inf' },
          });
          const d = res.data?.data as { form_data?: Record<string, unknown>; current_step?: number } | null;
          if (d?.form_data && Object.keys(d.form_data).length > 0) {
            setFormData(d.form_data);
            if (typeof d.current_step === 'number') setActiveStep(d.current_step);
          }
        } catch {
          // ignore temp draft load failures
        } finally {
          setTempDraftLoaded(true);
        }
      })();
      return;
    }
    let cancelled = false;
    (async () => {
      setLoadingInf(true);
      setLoadError('');
      try {
        const res = await api.get(`/infs/${idFromUrl}`);
        const inf = res.data as Record<string, unknown>;
        if (cancelled) return;
        const isAdmin = isStoredAdmin();
        const st = String(inf.status ?? '');
        const consumed = inf.recruiter_self_edit_consumed === true;
        if (!isAdmin && !canOpenRecruiterWizard(st, consumed)) {
          router.replace(`/dashboard/infs/${idFromUrl}`);
          return;
        }
        const cid = getCompanyId();
        if (!isAdmin && cid && inf.company_id != null && Number(cid) !== Number(inf.company_id)) {
          if (!cancelled) setLoadError('This INF does not belong to your company.');
          return;
        }
        setInfId(inf.id as number);
        setInfCompanyId(inf.company_id as number);
        const w = inf.wizard_form_data as Record<string, unknown> | null | undefined;
        const hasSnapshot = w && typeof w === 'object' && Object.keys(w).length > 0;
        setFormData(hasSnapshot ? { ...w! } : infApiToWizardForm(inf));
        setActiveStep(typeof inf.current_step === 'number' ? (inf.current_step as number) : 0);
        setIsRevertedEdit(st === 'reverted');
        setRevertFeedback(st === 'reverted' && typeof inf.rejection_reason === 'string' ? inf.rejection_reason : null);
        setIsSubmittedOneRevision((st === 'submitted' || st === 'pending') && !consumed);
      } catch {
        if (!cancelled) setLoadError('Could not load this INF. Try again from My INFs.');
      } finally {
        if (!cancelled) setLoadingInf(false);
      }
    })();
    return () => { cancelled = true; };
  }, [idFromUrl, router]);

  const saveTempDraft = useCallback(async (data: Record<string, unknown>, step: number) => {
    const companyId = infCompanyId || getCompanyId();
    if (!companyId) return;
    try {
      await api.post('/wizard-temp-draft', {
        company_id: companyId,
        form_type: 'inf',
        current_step: step,
        form_data: data,
      });
    } catch {
      // ignore temp draft save failures
    }
  }, []);

  const persistDraft = useCallback(
    async (data: Record<string, unknown>, step: number, currentInfId: number | null) => {
      const companyId = infCompanyId || getCompanyId();
      if (!companyId) {
        setSaveStatus('error');
        setSnackbarSeverity('error');
        setSnackbarMessage('Could not save — company ID missing. Please log out and log back in.');
        return;
      }
      setSaveStatus('saving');
      try {
        if (currentInfId) {
          await api.put(`/infs/${currentInfId}/wizard/draft`, {
            company_id: companyId,
            current_step: step,
            form_data: data,
          });
        } else {
          const res = await api.post('/infs/wizard/draft', {
            company_id: companyId,
            current_step: step,
            form_data: data,
          });
          const newId = res.data?.data?.id as number | undefined;
          if (newId) {
            setInfId(newId);
            router.replace(`/dashboard/infs/new?id=${newId}`, { scroll: false });
          }
        }
        await saveTempDraft(data, step);
        setSaveStatus('saved');
        setLastSaved(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
        setSnackbarSeverity('success');
        setSnackbarMessage('Draft saved successfully!');
      } catch (err: unknown) {
        setSaveStatus('error');
        const axiosErr = err as { response?: { status?: number; data?: { message?: string; errors?: Record<string, string[]> } }; code?: string; message?: string };
        const status = axiosErr?.response?.status;
        const msg = axiosErr?.response?.data?.message;
        const validationErrs = axiosErr?.response?.data?.errors;
        const code = axiosErr?.code;
        const errMessage = axiosErr?.message;
        let errorMsg = 'Could not save draft';
        if (!status && code) errorMsg = `Network error (${code}) — is the backend running on port 8000?`;
        else if (!status) errorMsg = `Request failed: ${errMessage || 'unknown error'}`;
        else if (status === 401) errorMsg = 'Session expired — please log in again';
        else if (status === 403) errorMsg = msg ?? 'Access denied';
        else if (status === 419) errorMsg = 'CSRF token expired — please reload the page';
        else if (status === 422 && validationErrs) errorMsg = 'Validation error: ' + Object.values(validationErrs).flat().join('; ');
        else if (status === 422 && msg) errorMsg = msg;
        else if (status === 500) errorMsg = 'Server error (500) — check backend logs';
        else if (msg) errorMsg = msg;
        setSnackbarSeverity('error');
        setSnackbarMessage(errorMsg);
        console.error('[INF Draft Save Error]', { status, code, errMessage, msg, err });
      }
    },
    [router, saveTempDraft]
  );

  useEffect(() => {
    if (idFromUrl || !tempDraftLoaded) return;
    const timer = setTimeout(() => {
      void saveTempDraft(formData, activeStep);
    }, 700);
    return () => clearTimeout(timer);
  }, [formData, activeStep, idFromUrl, tempDraftLoaded, saveTempDraft]);

  const handleSaveDraft = useCallback(
    async (patch?: Record<string, unknown>) => {
      const merged = { ...formData, ...(patch || {}) };
      setFormData(merged);
      setStepErrors([]);
      setFieldErrors({});
      await persistDraft(merged, activeStep, infId);
    },
    [formData, activeStep, infId, persistDraft]
  );

  const handleContinue = useCallback(
    async (patch?: Record<string, unknown>) => {
      const merged = { ...formData, ...(patch || {}) };
      const result = validateInfStep(activeStep, merged);
      if (hasValidationErrors(result)) {
        setFieldErrors(result.fieldErrors);
        setStepErrors(result.general);
        return;
      }
      setFieldErrors({});
      setStepErrors([]);
      setFormData(merged);
      const nextStep = Math.min(activeStep + 1, STEPS.length - 1);
      await persistDraft(merged, nextStep, infId);
      setActiveStep(nextStep);
    },
    [formData, activeStep, infId, persistDraft]
  );

  const handleBack = useCallback(() => {
    setActiveStep((s) => Math.max(s - 1, 0));
    setStepErrors([]);
    setFieldErrors({});
  }, []);

  const tabProps = {
    formData,
    updateForm,
    onNext: handleContinue,
    onBack: handleBack,
    onSaveDraft: handleSaveDraft,
    fieldErrors,
    onEditStep: setActiveStep,
  };

  if (loadingInf) {
    return (
      <DashboardLayout>
        <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}>
          <CircularProgress sx={{ color: '#7d0000' }} />
        </Box>
      </DashboardLayout>
    );
  }

  if (loadError) {
    return (
      <DashboardLayout>
        <Box sx={{ p: 4 }}>
          <Alert severity="error">{loadError}</Alert>
          <Button component={Link} href="/dashboard/infs" sx={{ mt: 2 }}>Back to My INFs</Button>
        </Box>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1200, mx: 'auto' }}>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <Button component={Link} href="/dashboard" startIcon={<ArrowBackIcon />}
            sx={{ color: 'text.secondary', textTransform: 'none', fontWeight: 500 }}>
            Dashboard
          </Button>
          <Typography color="text.secondary">/</Typography>
          <Typography fontWeight={600} color="text.primary">Submit New INF</Typography>
          {infId && (
            <Chip
              label={
                isRevertedEdit
                  ? 'Changes requested — edit & resubmit'
                  : isSubmittedOneRevision
                    ? 'One revision allowed'
                    : `Draft #${infId}`
              }
              size="small"
              sx={{ fontWeight: 700, fontSize: 11 }}
              color={isRevertedEdit ? 'warning' : isSubmittedOneRevision ? 'info' : 'default'}
            />
          )}
          <Box sx={{ ml: 'auto' }}>
            <SaveIndicator status={saveStatus} lastSaved={lastSaved} />
          </Box>
          <Button
            variant="outlined"
            color="error"
            startIcon={<RestartAltIcon />}
            onClick={async () => {
              setFormData({});
              setActiveStep(0);
              setStepErrors([]);
              setFieldErrors({});
              const companyId = getCompanyId();
              if (companyId) {
                try {
                  await api.delete('/wizard-temp-draft', { params: { company_id: companyId, form_type: 'inf' } });
                } catch { /* ignore */ }
              }
            }}
            sx={{ textTransform: 'none', borderRadius: 2 }}
          >
            Reset form
          </Button>
        </Box>

        <Box sx={{ mb: 3 }}>
          <Typography variant="h4" fontWeight={800} color="text.primary" gutterBottom>
            Internship Notification Form
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Save & Continue checks this step, then moves forward. Save draft keeps your progress without validation (shown in My INFs as draft).
          </Typography>
          <Box sx={{ mt: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.8 }}>
              <Typography variant="body2" fontWeight={700} color="#4a0000">
                Form completed
              </Typography>
              <Typography variant="body2" fontWeight={700} color="#4a0000">
                {progressPct}%
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={progressPct}
              sx={{
                height: 9,
                borderRadius: 999,
                bgcolor: '#f1f5f9',
                '& .MuiLinearProgress-bar': {
                  borderRadius: 999,
                  background: 'linear-gradient(90deg,#7d0000,#8A0303)',
                },
              }}
            />
          </Box>
        </Box>

        {revertFeedback && (
          <Alert severity="warning" sx={{ mb: 2, borderRadius: 2 }}>
            <Typography fontWeight={700} component="div" gutterBottom>
              {revertFeedback.includes('Admin approved your request') 
                ? 'Edit Request Approved — you may now edit and resubmit'
                : 'CDC requested changes — address the feedback below, then submit again'}
            </Typography>
            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{revertFeedback}</Typography>
          </Alert>
        )}

        {isSubmittedOneRevision && !revertFeedback && (
          <Alert severity="info" sx={{ mb: 2, borderRadius: 2 }}>
            <Typography variant="body2">
              You may revise and submit this INF <strong>once</strong> while it is under review. After that, only CDC can return it for further changes.
            </Typography>
          </Alert>
        )}

        {(stepErrors.length > 0 || Object.keys(fieldErrors).length > 0) && (
          <Alert
            severity="error"
            sx={{ mb: 2 }}
            onClose={() => { setStepErrors([]); setFieldErrors({}); }}
          >
            {stepErrors.length > 0 ? (
              <ul style={{ margin: 0, paddingLeft: 18 }}>
                {stepErrors.map((e) => <li key={e}>{e}</li>)}
              </ul>
            ) : (
              <Typography variant="body2" component="span">Please correct the errors highlighted below.</Typography>
            )}
          </Alert>
        )}

        <Paper elevation={0} sx={{ borderRadius: '20px', p: { xs: 2, md: 4 }, mb: 3, border: '1px solid rgba(0,0,0,0.06)' }}>
          <Stepper activeStep={activeStep} alternativeLabel connector={<ColorConnector />}>
            {STEPS.map((step, idx) => (
              <Step key={step.label} completed={idx < activeStep}>
                <StepLabel
                  StepIconComponent={ColorStepIcon}
                  sx={{
                    '& .MuiStepLabel-label': {
                      fontSize: 12, fontWeight: idx === activeStep ? 700 : 400,
                      color: idx === activeStep ? '#7d0000' : idx < activeStep ? '#16a34a' : '#94a3b8',
                      mt: 0.5,
                    },
                  }}
                >
                  {step.label}
                </StepLabel>
              </Step>
            ))}
          </Stepper>
        </Paper>

        <Paper elevation={0} sx={{ borderRadius: '20px', border: '1px solid rgba(0,0,0,0.06)', overflow: 'hidden' }}>
          <Box sx={{
            px: 4, py: 2.5,
            background: 'linear-gradient(90deg, #1f0101, #4a0000)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{
                width: 32, height: 32, borderRadius: '8px',
                background: 'linear-gradient(135deg,#F4B400,#f97316)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Typography fontWeight={800} fontSize={14} color="#fff">{String(activeStep + 1).padStart(2, '0')}</Typography>
              </Box>
              <Typography fontWeight={700} fontSize={18} color="#fff">{STEPS[activeStep].label.toUpperCase()}</Typography>
            </Box>
            <Box sx={{ opacity: 0.85 }}>
              <SaveIndicator status={saveStatus} lastSaved={lastSaved} />
            </Box>
          </Box>

          <Box sx={{ p: { xs: 2, md: 4 } }}>
            {activeStep === 0 && <InternshipProfileTab {...tabProps} />}
            {activeStep === 1 && <EligibilityTab {...tabProps} />}
            {activeStep === 2 && <StipendTab {...tabProps} />}
            {activeStep === 3 && <SelectionTab {...tabProps} />}
            {activeStep === 4 && <InfDeclarationTab {...tabProps} infId={infId} />}
          </Box>
        </Paper>

      </Box>
      <Snackbar
        open={!!snackbarMessage}
        autoHideDuration={5000}
        onClose={() => setSnackbarMessage('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbarMessage('')}
          severity={snackbarSeverity}
          sx={{ width: '100%', borderRadius: 2 }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </DashboardLayout>
  );
}

export default function NewInfPage() {
  return (
    <Suspense fallback={
      <DashboardLayout>
        <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}>
          <CircularProgress sx={{ color: '#7d0000' }} />
        </Box>
      </DashboardLayout>
    }>
      <NewInfContent />
    </Suspense>
  );
}
