'use client';

import { useState, useCallback } from 'react';
import {
  Box, Typography, Paper, Button, Stepper, Step, StepLabel, StepConnector,
  stepConnectorClasses, Chip,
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
import CircularProgress from '@mui/material/CircularProgress';
import DashboardLayout from '@/components/layout/DashboardLayout';
import JobProfileTab from '@/components/jnf/JobProfileTab';
import EligibilityTab from '@/components/jnf/EligibilityTab';
import SalaryTab from '@/components/jnf/SalaryTab';
import SelectionTab from '@/components/jnf/SelectionTab';
import DeclarationTab from '@/components/jnf/DeclarationTab';
import { useDraft, SaveStatus } from '@/lib/useDraft';

const STEPS = [
  { label: 'Job Profile', icon: <WorkOutlineIcon /> },
  { label: 'Eligibility & Courses', icon: <SchoolIcon /> },
  { label: 'Salary Details', icon: <AttachMoneyIcon /> },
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

// ─── Save Status Indicator ───────────────────────────────────────────────────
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
        <Typography fontSize={12} color="#dc2626" fontWeight={600}>Not saved — check connection</Typography>
      </Box>
    );
  }
  // idle
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
      <CloudUploadIcon sx={{ fontSize: 15, color: '#94a3b8' }} />
      <Typography fontSize={12} color="#94a3b8" fontWeight={600}>Auto-save enabled</Typography>
    </Box>
  );
}

// ─── Draft Restored Banner ───────────────────────────────────────────────────
function DraftBanner({ lastSaved, onDiscard }: { lastSaved: string; onDiscard: () => void }) {
  return (
    <Paper
      elevation={0}
      sx={{
        mb: 3, px: 3, py: 2,
        background: 'linear-gradient(90deg, #fffbeb, #fef3c7)',
        border: '1px solid #fde68a',
        borderRadius: '14px',
        display: 'flex', alignItems: 'center', gap: 2,
      }}
    >
      <Box sx={{
        width: 36, height: 36, borderRadius: '10px',
        background: 'linear-gradient(135deg, #f59e0b, #fbbf24)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        <CloudUploadIcon sx={{ fontSize: 18, color: '#fff' }} />
      </Box>
      <Box sx={{ flex: 1 }}>
        <Typography fontWeight={700} fontSize={14} color="#92400e">
          Draft Restored
        </Typography>
        <Typography fontSize={12} color="#b45309">
          Your form progress from {lastSaved} has been restored. Continue where you left off.
        </Typography>
      </Box>
      <Button
        size="small"
        onClick={onDiscard}
        sx={{
          textTransform: 'none', fontWeight: 600, fontSize: 12,
          color: '#92400e', borderColor: '#fde68a', flexShrink: 0,
          '&:hover': { bgcolor: '#fef9c3' },
        }}
        variant="outlined"
      >
        Start Fresh
      </Button>
    </Paper>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────
export default function NewJnfPage() {
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState<Record<string, unknown>>({});
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [lastSaved, setLastSaved] = useState('');
  const [draftRestored, setDraftRestored] = useState(false);
  const [draftRestoredAt, setDraftRestoredAt] = useState('');

  const updateForm = useCallback((data: Record<string, unknown>) => {
    setFormData(prev => ({ ...prev, ...data }));
  }, []);

  const handleDraftRestored = useCallback(
    (restoredData: Record<string, unknown>, step: number) => {
      setFormData(restoredData);
      setActiveStep(step);
      setDraftRestored(true);
      setDraftRestoredAt(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
    },
    []
  );

  const handleStatusChange = useCallback((status: SaveStatus) => {
    setSaveStatus(status);
    if (status === 'saved') {
      setLastSaved(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
    }
  }, []);

  const { clearDraft, saveNow } = useDraft({
    activeStep,
    formData,
    onDraftRestored: handleDraftRestored,
    onStatusChange: handleStatusChange,
  });

  const handleNext = useCallback(async () => {
    await saveNow();
    setActiveStep(s => Math.min(s + 1, STEPS.length - 1));
  }, [saveNow]);

  const handleBack = useCallback(() => {
    setActiveStep(s => Math.max(s - 1, 0));
  }, []);

  const handleDiscardDraft = useCallback(() => {
    setFormData({});
    setActiveStep(0);
    setDraftRestored(false);
    clearDraft();
  }, [clearDraft]);

  const tabProps = { formData, updateForm, onNext: handleNext, onBack: handleBack, onClearDraft: clearDraft };

  return (
    <DashboardLayout>
      <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1200, mx: 'auto' }}>

        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <Button component={Link} href="/dashboard" startIcon={<ArrowBackIcon />}
            sx={{ color: 'text.secondary', textTransform: 'none', fontWeight: 500 }}>
            Dashboard
          </Button>
          <Typography color="text.secondary">/</Typography>
          <Typography fontWeight={600} color="text.primary">Submit New JNF</Typography>
          <Chip label="2024–25" size="small"
            sx={{ bgcolor: '#fdf2f2', color: '#1d4ed8', fontWeight: 700, fontSize: 11, ml: 1 }} />
          <Box sx={{ ml: 'auto' }}>
            <SaveIndicator status={saveStatus} lastSaved={lastSaved} />
          </Box>
        </Box>

        {/* Page Title */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h4" fontWeight={800} color="text.primary" gutterBottom>
            Job Notification Form
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Complete all sections to submit your JNF. Your progress is automatically saved at each step.
          </Typography>
        </Box>

        {/* Draft Restored Banner */}
        {draftRestored && (
          <DraftBanner lastSaved={draftRestoredAt} onDiscard={handleDiscardDraft} />
        )}

        {/* Stepper */}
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

        {/* Tab Content */}
        <Paper elevation={0} sx={{ borderRadius: '20px', border: '1px solid rgba(0,0,0,0.06)', overflow: 'hidden' }}>
          {/* Section Header */}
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
            {/* Inline save indicator in dark header */}
            <Box sx={{ opacity: 0.85 }}>
              <SaveIndicator status={saveStatus} lastSaved={lastSaved} />
            </Box>
          </Box>

          <Box sx={{ p: { xs: 2, md: 4 } }}>
            {activeStep === 0 && <JobProfileTab {...tabProps} />}
            {activeStep === 1 && <EligibilityTab {...tabProps} />}
            {activeStep === 2 && <SalaryTab {...tabProps} />}
            {activeStep === 3 && <SelectionTab {...tabProps} />}
            {activeStep === 4 && <DeclarationTab {...tabProps} />}
          </Box>
        </Paper>

      </Box>
    </DashboardLayout>
  );
}
