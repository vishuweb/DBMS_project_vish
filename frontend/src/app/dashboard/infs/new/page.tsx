'use client';

import { useState } from 'react';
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
import DashboardLayout from '@/components/layout/DashboardLayout';
import InternshipProfileTab from '@/components/inf/InternshipProfileTab';
import EligibilityTab from '@/components/jnf/EligibilityTab'; // 100% reuse from JNF
import StipendTab from '@/components/inf/StipendTab';
import SelectionTab from '@/components/jnf/SelectionTab'; // 100% reuse from JNF
import InfDeclarationTab from '@/components/inf/InfDeclarationTab';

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
    boxShadow: ownerState.active ? '0 4px 14px rgba(30,64,175,0.4)' : 'none',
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

export default function NewInfPage() {
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState<Record<string, unknown>>({});

  const updateForm = (data: Record<string, unknown>) => setFormData(prev => ({ ...prev, ...data }));

  const handleNext = () => setActiveStep(s => Math.min(s + 1, STEPS.length - 1));
  const handleBack = () => setActiveStep(s => Math.max(s - 1, 0));

  const tabProps = { formData, updateForm, onNext: handleNext, onBack: handleBack };

  return (
    <DashboardLayout>
      <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1200, mx: 'auto' }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
          <Button component={Link} href="/dashboard/infs" startIcon={<ArrowBackIcon />}
            sx={{ color: 'text.secondary', textTransform: 'none', fontWeight: 500 }}>
            My INFs
          </Button>
          <Typography color="text.secondary">/</Typography>
          <Typography fontWeight={600} color="text.primary">Submit New INF</Typography>
          <Chip label="2024–25" size="small"
            sx={{ bgcolor: '#fdf2f2', color: '#1d4ed8', fontWeight: 700, fontSize: 11, ml: 1 }} />
        </Box>

        {/* Page Title */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" fontWeight={800} color="text.primary" gutterBottom>
            Internship Notification Form
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Complete all sections to submit your INF. Your progress is auto-saved.
          </Typography>
        </Box>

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
            display: 'flex', alignItems: 'center', gap: 2,
          }}>
            <Box sx={{
              width: 32, height: 32, borderRadius: '8px',
              background: 'linear-gradient(135deg,#F4B400,#f97316)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Typography fontWeight={800} fontSize={14} color="#fff">{String(activeStep + 1).padStart(2, '0')}</Typography>
            </Box>
            <Typography fontWeight={700} fontSize={18} color="#fff">{STEPS[activeStep].label.toUpperCase()}</Typography>
          </Box>

          <Box sx={{ p: { xs: 2, md: 4 } }}>
            {activeStep === 0 && <InternshipProfileTab {...tabProps} />}
            {activeStep === 1 && <EligibilityTab {...tabProps} />}
            {activeStep === 2 && <StipendTab {...tabProps} />}
            {activeStep === 3 && <SelectionTab {...tabProps} />}
            {activeStep === 4 && <InfDeclarationTab {...tabProps} />}
          </Box>
        </Paper>
      </Box>
    </DashboardLayout>
  );
}
