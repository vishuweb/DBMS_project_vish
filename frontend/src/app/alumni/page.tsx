'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  FormHelperText,
  Button,
  Alert,
  Divider,
  CircularProgress,
  Collapse,
  Link as MuiLink,
} from '@mui/material';
import Link from 'next/link';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SchoolIcon from '@mui/icons-material/School';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import api from '@/lib/api';

// ─── Static data ─────────────────────────────────────────────────────────────

const PROGRAMMES = [
  'Bachelor of Technology (B.Tech)',
  'Bachelor of Engineering (BE)',
  'Dual Degree',
  'Dual Degree (Category A)',
  'Dual Degree (Category B)',
  'Dual Degree (Category C)',
  'Dual Degree (Category C1)',
  'Dual Degree (Category C2)',
  'Dual Degree (Category D)',
  'Dual Degree B.Tech with MBA',
  'Double Major',
  'Integrated Master of Science (Int. M.Sc)',
  'Integrated Master of Technology (Int. M.Tech)',
  'Integrated Master of Science and Technology (Int. M.Sc Tech)',
  'Integrated Bachelor of Science and Master of Science (Int. BS-MS)',
  'Master of Technology (M.Tech)',
  'Master of Technology — 3 Years',
  'Executive Master of Technology — 2 Years',
  'Executive Master of Technology — 3 Years',
  'Master of Science (M.Sc)',
  'Master of Science and Technology (M.Sc Tech)',
  'Master of Business Administration (MBA)',
  'MBA — Business Analytics',
  'Executive MBA',
  'Master of Arts (MA)',
  'Master of Philosophy (M.Phil)',
  'PG Diploma',
  'Honours Course',
  'Doctor of Philosophy (Ph.D)',
  'Preparatory',
  'Online',
  'Special',
  'Other',
];

const DEPARTMENTS = [
  'Applied Geology',
  'Applied Geophysics',
  'Chemical Engineering',
  'Chemistry and Chemical Biology',
  'Civil Engineering',
  'Computer Science and Engineering',
  'Electrical Engineering',
  'Electronics Engineering',
  'Environmental Science & Engineering',
  'Fuel, Minerals and Metallurgical Engineering',
  'Humanities and Social Sciences',
  'Management Studies and Industrial Engineering',
  'Mathematics and Computing',
  'Mechanical Engineering',
  'Mining Engineering',
  'Petroleum Engineering',
  'Physics',
  'Other',
];

const BRANCHES = [
  'Applied Geology',
  'Applied Geophysics',
  'Artificial Intelligence & Data Science',
  'Business Analytics',
  'Chemical Engineering',
  'Chemistry',
  'Civil Engineering',
  'Communication and Signal Processing',
  'Computer Science and Engineering',
  'Computer Science and Engineering + CSE (Dual)',
  'Data Analytics',
  'Digital Humanities and Social Sciences',
  'Earthquake Science & Engineering',
  'Electrical Engineering',
  'Electronics and Communication Engineering',
  'Electronics and Instrumentation Engineering',
  'Engineering Geology',
  'Engineering Physics',
  'Environmental Engineering',
  'Environmental Science',
  'Environmental Science and Engineering',
  'Financial Management',
  'Fuel & Energy Engineering',
  'Fuel Engineering',
  'Fuel, Minerals and Metallurgical Engineering',
  'Geo-Exploration',
  'Geomatics',
  'Geotechnical Engineering',
  'Humanities & Social Sciences',
  'Industrial Engineering and Management',
  'Management',
  'Master of Business Administration',
  'Executive Master of Business Administration',
  'Mathematics',
  'Mathematics and Computing',
  'Mechanical Engineering',
  'Mechanical Engg. (Spl: Machine Design)',
  'Mechanical Engg. (Spl: Maintenance Engineering and Tribology)',
  'Mechanical Engg. (Spl: Manufacturing Engineering)',
  'Mechanical Engg. (Spl: Thermal Engineering)',
  'Mine Electrical Engineering',
  'Mineral Engineering',
  'Mineral Engineering + Mineral Engineering (Dual)',
  'Mineral Exploration',
  'Minerals and Metallurgical Engineering',
  'Mining Engineering',
  'Mining Engineering + Mining Engineering (Dual)',
  'Mining Engineering & MBA (Dual)',
  'Mining Machinery Engineering',
  'Metallurgical Engineering',
  'Opencast Mining',
  'Operation Management',
  'Optical Communication & Integrated Photonics',
  'Optoelectronics and Optical Communication Engineering',
  'Petroleum Engineering',
  'Petroleum Exploration',
  'Pharmaceutical Science & Engineering',
  'Philosophy',
  'Physics',
  'Power Electronics and Electrical Drives',
  'Power System Engineering',
  'Psychology',
  'RF & Microwave Engineering',
  'Social Media and Culture',
  'Sociology',
  'Statistics',
  'Structural Engineering',
  'Transportation Engineering',
  'Tunnelling and Underground Space Technology',
  'VLSI Design',
  'Water Resources Engineering',
  'Other',
];

// ─── Types ────────────────────────────────────────────────────────────────────

type FormData = {
  email: string;
  full_name: string;
  phone_number: string;
  year_of_completion: string;
  programme: string;
  programme_other: string;
  department: string;
  department_other: string;
  branch: string;
  branch_other: string;
  current_job: string;
  organisation: string;
  areas_of_interest: string;
  linkedin_url: string;
  general_comments: string;
};

type FormErrors = Partial<Record<keyof FormData, string>>;

const INITIAL_FORM: FormData = {
  email: '',
  full_name: '',
  phone_number: '',
  year_of_completion: '',
  programme: '',
  programme_other: '',
  department: '',
  department_other: '',
  branch: '',
  branch_other: '',
  current_job: '',
  organisation: '',
  areas_of_interest: '',
  linkedin_url: '',
  general_comments: '',
};

const LS_KEY = 'alumni_mentorship_form_draft';

// ─── Validation ───────────────────────────────────────────────────────────────

function validate(data: FormData): FormErrors {
  const errors: FormErrors = {};
  const currentYear = new Date().getFullYear();

  if (!data.email.trim()) {
    errors.email = 'Email is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!data.full_name.trim()) errors.full_name = 'Full name is required.';

  if (!data.phone_number.trim()) {
    errors.phone_number = 'Phone number is required.';
  } else if (!/^\+?[\d\s\-]{10,}$/.test(data.phone_number)) {
    errors.phone_number = 'Please enter a valid phone number (e.g. +91-12345-12345).';
  }

  if (!data.year_of_completion.trim()) {
    errors.year_of_completion = 'Year of degree completion is required.';
  } else {
    const year = parseInt(data.year_of_completion, 10);
    if (isNaN(year) || year < 1926 || year > currentYear) {
      errors.year_of_completion = `Year must be between 1926 and ${currentYear}.`;
    }
  }

  if (!data.programme) errors.programme = 'Please select a programme.';
  if (data.programme === 'Other' && !data.programme_other.trim()) {
    errors.programme_other = 'Please specify your programme.';
  }

  if (!data.department) errors.department = 'Please select a department.';
  if (data.department === 'Other' && !data.department_other.trim()) {
    errors.department_other = 'Please specify your department.';
  }

  if (!data.branch) errors.branch = 'Please select a branch / specialisation.';
  if (data.branch === 'Other' && !data.branch_other.trim()) {
    errors.branch_other = 'Please specify your branch / specialisation.';
  }

  if (!data.current_job.trim()) errors.current_job = 'Current job / designation is required.';
  if (!data.organisation.trim()) errors.organisation = 'Organisation / company is required.';
  if (!data.areas_of_interest.trim()) errors.areas_of_interest = 'Areas of interest are required.';

  if (!data.linkedin_url.trim()) {
    errors.linkedin_url = 'LinkedIn profile URL is required.';
  } else if (!data.linkedin_url.startsWith('https://')) {
    errors.linkedin_url = 'LinkedIn URL must start with https://';
  } else {
    try {
      new URL(data.linkedin_url);
    } catch {
      errors.linkedin_url = 'Please enter a valid URL.';
    }
  }

  return errors;
}

function validateField(field: keyof FormData, data: FormData): string {
  return validate(data)[field] || '';
}

// ─── Section wrapper ──────────────────────────────────────────────────────────

function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Paper
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'rgba(30,64,175,0.12)',
        borderRadius: '16px',
        p: { xs: 3, md: 4 },
        mb: 3,
        background: '#fff',
      }}
    >
      <Typography
        variant="subtitle1"
        fontWeight={700}
        sx={{
          mb: 3,
          color: '#1E40AF',
          fontSize: 14,
          textTransform: 'uppercase',
          letterSpacing: 0.8,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          '&::after': {
            content: '""',
            flex: 1,
            height: '1px',
            bgcolor: 'rgba(30,64,175,0.12)',
            ml: 1,
          },
        }}
      >
        {title}
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        {children}
      </Box>
    </Paper>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function AlumniPage() {
  const [form, setForm] = useState<FormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormData, boolean>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<FormData>;
        setForm((prev) => ({ ...prev, ...parsed }));
      }
    } catch { }

    // Prefill email if logged in
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (user?.email) {
        setForm((prev) => ({ ...prev, email: user.email }));
      }
    } catch { }
  }, []);

  // Auto-save to localStorage
  const saveToStorage = useCallback((data: FormData) => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(data));
    } catch { }
  }, []);

  const handleChange = (field: keyof FormData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | { target: { value: string } }
  ) => {
    const value = e.target.value;
    const updated = { ...form, [field]: value };
    setForm(updated);
    saveToStorage(updated);
    if (touched[field]) {
      setErrors((prev) => ({ ...prev, [field]: validateField(field, updated) }));
    }
  };

  const handleBlur = (field: keyof FormData) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({ ...prev, [field]: validateField(field, form) }));
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to clear the form? All entered data will be lost.')) {
      setForm(INITIAL_FORM);
      setErrors({});
      setTouched({});
      setSubmitStatus('idle');
      try { localStorage.removeItem(LS_KEY); } catch { }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate all fields
    const allErrors = validate(form);
    setErrors(allErrors);
    // Mark all fields as touched
    const allTouched = Object.keys(form).reduce(
      (acc, key) => ({ ...acc, [key]: true }),
      {} as Record<keyof FormData, boolean>
    );
    setTouched(allTouched);

    if (Object.keys(allErrors).length > 0) return;

    setSubmitting(true);
    setSubmitStatus('idle');

    try {
      const payload = { ...form, year_of_completion: parseInt(form.year_of_completion, 10) };
      await api.post('/alumni/apply', payload);
      setSubmitStatus('success');
      setForm(INITIAL_FORM);
      setErrors({});
      setTouched({});
      try { localStorage.removeItem(LS_KEY); } catch { }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: unknown) {
      setSubmitStatus('error');
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setErrorMessage(
        axiosErr?.response?.data?.message || 'Something went wrong. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const fieldProps = (field: keyof FormData) => ({
    value: form[field],
    onChange: handleChange(field),
    onBlur: handleBlur(field),
    error: touched[field] && !!errors[field],
    helperText: touched[field] ? errors[field] : undefined,
    inputProps: { 'aria-required': 'true', 'aria-describedby': `${field}-error` },
    id: field,
  });

  const currentYear = new Date().getFullYear();

  if (submitStatus === 'success') {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: '#f3f5fa', display: 'flex', alignItems: 'center', py: 6 }}>
        <Container maxWidth="sm">
          <Paper
            elevation={0}
            sx={{
              p: { xs: 4, md: 6 },
              textAlign: 'center',
              borderRadius: '24px',
              border: '1px solid rgba(22,163,74,0.2)',
              background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
            }}
          >
            <CheckCircleOutlineIcon sx={{ fontSize: 72, color: '#16a34a', mb: 2 }} />
            <Typography variant="h5" fontWeight={800} color="#15803d" gutterBottom>
              Application Received!
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4, lineHeight: 1.8 }}>
              Thank you! Your mentorship application has been received.
              A confirmation will be sent to your email.
            </Typography>
            <Button
              component={Link}
              href="/"
              variant="contained"
              sx={{
                background: 'linear-gradient(90deg, #1E40AF, #2563eb)',
                borderRadius: '12px',
                px: 4,
                py: 1.3,
                fontWeight: 700,
              }}
            >
              Back to Home
            </Button>
          </Paper>
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f3f5fa' }}>
      {/* Header */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #1E40AF 0%, #1d4ed8 60%, #2563eb 100%)',
          color: '#fff',
          py: { xs: 4, md: 6 },
          px: 2,
          borderBottom: '4px solid #F4B400',
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <Button
              component={Link}
              href="/"
              startIcon={<ArrowBackIcon />}
              sx={{
                color: 'rgba(255,255,255,0.8)',
                fontSize: 13,
                fontWeight: 600,
                '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.1)' },
                borderRadius: '8px',
                px: 1.5,
                py: 0.5,
              }}
            >
              Back to Home
            </Button>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 3 }}>
            <Box
              sx={{
                bgcolor: 'rgba(244,180,0,0.2)',
                border: '2px solid rgba(244,180,0,0.5)',
                borderRadius: '16px',
                p: 1.5,
                display: { xs: 'none', sm: 'flex' },
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <SchoolIcon sx={{ fontSize: 40, color: '#F4B400' }} />
            </Box>
            <Box>
              <Typography
                variant="overline"
                sx={{ color: '#93c5fd', letterSpacing: 2, fontWeight: 600, fontSize: 11 }}
              >
                IIT (ISM) DHANBAD — CAREER DEVELOPMENT CENTRE
              </Typography>
              <Typography variant="h4" fontWeight={800} sx={{ mt: 0.5, lineHeight: 1.2, fontSize: { xs: 22, md: 30 } }}>
                Alumni Mentorship Application Form
              </Typography>
              <Typography variant="subtitle1" sx={{ color: '#93c5fd', mt: 0.5, fontWeight: 500, fontSize: 14 }}>
                Mentors Programme
              </Typography>
            </Box>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        {/* Description Block */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, md: 4 },
            mb: 3,
            borderRadius: '16px',
            border: '1px solid rgba(30,64,175,0.12)',
            background: 'linear-gradient(135deg, #eff6ff 0%, #fff 100%)',
          }}
        >
          <Typography variant="body1" sx={{ mb: 1, color: 'text.primary', lineHeight: 1.8 }}>
            This form is intended only for <strong>Alumni of IIT (ISM) Dhanbad</strong> who wish to
            mentor current students or fellow alumni.
          </Typography>
          <Typography variant="body2" sx={{ mb: 1, color: 'text.secondary' }}>
            For more details about the programme, visit the{' '}
            <MuiLink href="#" underline="always" sx={{ color: '#1E40AF' }}>
              Alumni portal
            </MuiLink>
            .
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            For trouble filling this form, contact:{' '}
            <MuiLink href="mailto:cdc@iitism.ac.in" underline="always" sx={{ color: '#1E40AF' }}>
              cdc@iitism.ac.in
            </MuiLink>
          </Typography>
          <Divider sx={{ my: 2 }} />
          <Typography variant="caption" sx={{ color: '#dc2626', fontWeight: 600 }}>
            * Indicates required field
          </Typography>
        </Paper>

        {/* Success / Error banners */}
        <Collapse in={submitStatus === 'error'}>
          <Alert
            severity="error"
            onClose={() => setSubmitStatus('idle')}
            sx={{ mb: 3, borderRadius: '12px' }}
            role="alert"
          >
            {errorMessage || 'Submission failed. Please check your details and try again.'}
          </Alert>
        </Collapse>

        <form onSubmit={handleSubmit} noValidate aria-label="Alumni Mentorship Application Form">
          {/* Section 1: Personal Info */}
          <FormSection title="Personal Information">
            <TextField
              {...fieldProps('email')}
              label="Email *"
              type="email"
              placeholder="your@email.com"
              fullWidth
              variant="outlined"
              size="small"
              inputProps={{ ...fieldProps('email').inputProps, id: 'email', 'aria-label': 'Email' }}
              FormHelperTextProps={{ id: 'email-error', role: errors.email ? 'alert' : undefined }}
            />
            <TextField
              {...fieldProps('full_name')}
              label="Full Name *"
              type="text"
              fullWidth
              variant="outlined"
              size="small"
              inputProps={{ ...fieldProps('full_name').inputProps, id: 'full_name', 'aria-label': 'Full Name' }}
              FormHelperTextProps={{ id: 'full_name-error', role: errors.full_name ? 'alert' : undefined }}
            />
            <TextField
              {...fieldProps('phone_number')}
              label="Phone Number *"
              type="tel"
              fullWidth
              variant="outlined"
              size="small"
              helperText={
                touched.phone_number && errors.phone_number
                  ? errors.phone_number
                  : 'Will not be shared publicly. Include country code, e.g. +91-12345-12345'
              }
              error={touched.phone_number && !!errors.phone_number}
              inputProps={{ ...fieldProps('phone_number').inputProps, id: 'phone_number', 'aria-label': 'Phone Number' }}
              FormHelperTextProps={{ id: 'phone_number-error', role: touched.phone_number && errors.phone_number ? 'alert' : undefined }}
            />
          </FormSection>

          {/* Section 2: Academic Info */}
          <FormSection title="Academic Details">
            <TextField
              {...fieldProps('year_of_completion')}
              label="Year of Degree Completion *"
              type="number"
              fullWidth
              variant="outlined"
              size="small"
              inputProps={{
                ...fieldProps('year_of_completion').inputProps,
                id: 'year_of_completion',
                min: 1926,
                max: currentYear,
                'aria-label': 'Year of Degree Completion',
              }}
              helperText={
                touched.year_of_completion && errors.year_of_completion
                  ? errors.year_of_completion
                  : `e.g. 1997 (between 1926 and ${currentYear})`
              }
              error={touched.year_of_completion && !!errors.year_of_completion}
              FormHelperTextProps={{ id: 'year_of_completion-error', role: touched.year_of_completion && errors.year_of_completion ? 'alert' : undefined }}
            />

            {/* Programme */}
            <FormControl
              fullWidth
              size="small"
              error={touched.programme && !!errors.programme}
            >
              <InputLabel id="programme-label" htmlFor="programme">Programme *</InputLabel>
              <Select
                labelId="programme-label"
                id="programme"
                value={form.programme}
                label="Programme *"
                onChange={(e) => handleChange('programme')(e as React.ChangeEvent<HTMLInputElement>)}
                onBlur={handleBlur('programme')}
                inputProps={{ 'aria-required': 'true', 'aria-describedby': 'programme-error' }}
              >
                {PROGRAMMES.map((p) => (
                  <MenuItem key={p} value={p}>{p}</MenuItem>
                ))}
              </Select>
              {touched.programme && errors.programme && (
                <FormHelperText id="programme-error" role="alert">{errors.programme}</FormHelperText>
              )}
            </FormControl>

            <Collapse in={form.programme === 'Other'}>
              <TextField
                {...fieldProps('programme_other')}
                label="Please specify your programme *"
                type="text"
                fullWidth
                variant="outlined"
                size="small"
                inputProps={{ ...fieldProps('programme_other').inputProps, id: 'programme_other' }}
                FormHelperTextProps={{ id: 'programme_other-error', role: errors.programme_other ? 'alert' : undefined }}
              />
            </Collapse>

            {/* Department */}
            <FormControl
              fullWidth
              size="small"
              error={touched.department && !!errors.department}
            >
              <InputLabel id="department-label" htmlFor="department">Department *</InputLabel>
              <Select
                labelId="department-label"
                id="department"
                value={form.department}
                label="Department *"
                onChange={(e) => handleChange('department')(e as React.ChangeEvent<HTMLInputElement>)}
                onBlur={handleBlur('department')}
                inputProps={{ 'aria-required': 'true', 'aria-describedby': 'department-error' }}
              >
                {DEPARTMENTS.map((d) => (
                  <MenuItem key={d} value={d}>{d}</MenuItem>
                ))}
              </Select>
              {touched.department && errors.department && (
                <FormHelperText id="department-error" role="alert">{errors.department}</FormHelperText>
              )}
            </FormControl>

            <Collapse in={form.department === 'Other'}>
              <TextField
                {...fieldProps('department_other')}
                label="Please specify your department *"
                type="text"
                fullWidth
                variant="outlined"
                size="small"
                inputProps={{ ...fieldProps('department_other').inputProps, id: 'department_other' }}
                FormHelperTextProps={{ id: 'department_other-error', role: errors.department_other ? 'alert' : undefined }}
              />
            </Collapse>

            {/* Branch */}
            <FormControl
              fullWidth
              size="small"
              error={touched.branch && !!errors.branch}
            >
              <InputLabel id="branch-label" htmlFor="branch">Branch / Specialisation *</InputLabel>
              <Select
                labelId="branch-label"
                id="branch"
                value={form.branch}
                label="Branch / Specialisation *"
                onChange={(e) => handleChange('branch')(e as React.ChangeEvent<HTMLInputElement>)}
                onBlur={handleBlur('branch')}
                inputProps={{ 'aria-required': 'true', 'aria-describedby': 'branch-error' }}
                MenuProps={{ PaperProps: { style: { maxHeight: 340 } } }}
              >
                {BRANCHES.map((b) => (
                  <MenuItem key={b} value={b}>{b}</MenuItem>
                ))}
              </Select>
              {touched.branch && errors.branch && (
                <FormHelperText id="branch-error" role="alert">{errors.branch}</FormHelperText>
              )}
            </FormControl>

            <Collapse in={form.branch === 'Other'}>
              <TextField
                {...fieldProps('branch_other')}
                label="Please specify your branch / specialisation *"
                type="text"
                fullWidth
                variant="outlined"
                size="small"
                inputProps={{ ...fieldProps('branch_other').inputProps, id: 'branch_other' }}
                FormHelperTextProps={{ id: 'branch_other-error', role: errors.branch_other ? 'alert' : undefined }}
              />
            </Collapse>
          </FormSection>

          {/* Section 3: Professional Info */}
          <FormSection title="Professional Details">
            <TextField
              {...fieldProps('current_job')}
              label="Current Job / Designation *"
              type="text"
              placeholder="e.g. Software Engineer at Google"
              fullWidth
              variant="outlined"
              size="small"
              inputProps={{ ...fieldProps('current_job').inputProps, id: 'current_job', 'aria-label': 'Current Job or Designation' }}
              FormHelperTextProps={{ id: 'current_job-error', role: errors.current_job ? 'alert' : undefined }}
            />
            <TextField
              {...fieldProps('organisation')}
              label="Organisation / Company *"
              type="text"
              fullWidth
              variant="outlined"
              size="small"
              inputProps={{ ...fieldProps('organisation').inputProps, id: 'organisation', 'aria-label': 'Organisation or Company' }}
              FormHelperTextProps={{ id: 'organisation-error', role: errors.organisation ? 'alert' : undefined }}
            />
            <TextField
              {...fieldProps('linkedin_url')}
              label="LinkedIn Profile URL *"
              type="url"
              placeholder="https://linkedin.com/in/yourprofile"
              fullWidth
              variant="outlined"
              size="small"
              inputProps={{ ...fieldProps('linkedin_url').inputProps, id: 'linkedin_url', 'aria-label': 'LinkedIn Profile URL' }}
              FormHelperTextProps={{ id: 'linkedin_url-error', role: errors.linkedin_url ? 'alert' : undefined }}
            />
          </FormSection>

          {/* Section 4: Mentorship Info */}
          <FormSection title="Mentorship Details">
            <TextField
              {...fieldProps('areas_of_interest')}
              label="Areas of Interest for Mentorship *"
              multiline
              minRows={3}
              fullWidth
              variant="outlined"
              helperText={
                touched.areas_of_interest && errors.areas_of_interest
                  ? errors.areas_of_interest
                  : 'Used to match you with mentees. E.g. Entrepreneurship, Career Guidance, Core Engineering, Research, Finance, GATE Prep, etc.'
              }
              error={touched.areas_of_interest && !!errors.areas_of_interest}
              inputProps={{ ...fieldProps('areas_of_interest').inputProps, id: 'areas_of_interest', 'aria-label': 'Areas of Interest for Mentorship' }}
              FormHelperTextProps={{ id: 'areas_of_interest-error', role: touched.areas_of_interest && errors.areas_of_interest ? 'alert' : undefined }}
            />
            <TextField
              {...fieldProps('general_comments')}
              label="General Comments"
              multiline
              minRows={3}
              placeholder="Anything else you'd like to share"
              fullWidth
              variant="outlined"
              error={false}
              helperText={undefined}
              inputProps={{ id: 'general_comments', 'aria-label': 'General Comments' }}
            />
          </FormSection>

          {/* Actions */}
          <Box
            sx={{
              display: 'flex',
              gap: 2,
              justifyContent: 'flex-end',
              flexWrap: 'wrap',
              mt: 1,
              mb: 4,
            }}
          >
            <Button
              type="button"
              variant="outlined"
              onClick={handleReset}
              disabled={submitting}
              sx={{
                borderRadius: '12px',
                px: 4,
                py: 1.2,
                fontWeight: 600,
                borderColor: '#94a3b8',
                color: '#64748b',
                '&:hover': { borderColor: '#64748b', bgcolor: '#f8fafc' },
              }}
            >
              Reset Form
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={submitting}
              sx={{
                background: submitting
                  ? undefined
                  : 'linear-gradient(90deg, #1E40AF, #2563eb)',
                borderRadius: '12px',
                px: 5,
                py: 1.2,
                fontWeight: 700,
                fontSize: 15,
                boxShadow: '0 4px 14px rgba(30,64,175,0.35)',
                '&:hover:not(:disabled)': {
                  background: 'linear-gradient(90deg, #1d3fa0, #1d4ed8)',
                  boxShadow: '0 6px 20px rgba(30,64,175,0.45)',
                },
                minWidth: 180,
              }}
              startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : null}
            >
              {submitting ? 'Submitting…' : 'Submit Application'}
            </Button>
          </Box>
        </form>

        {/* Footer */}
        <Box
          sx={{
            textAlign: 'center',
            py: 3,
            borderTop: '1px solid rgba(0,0,0,0.06)',
          }}
        >
          <Typography variant="caption" color="text.secondary">
            © {currentYear} IIT (ISM) Dhanbad — Centre for Development of Career &nbsp;|&nbsp;{' '}
            <MuiLink href="#" underline="hover" sx={{ color: 'text.secondary' }}>Privacy Policy</MuiLink>
            {' '}&nbsp;|&nbsp;{' '}
            <MuiLink href="#" underline="hover" sx={{ color: 'text.secondary' }}>Terms of Use</MuiLink>
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}
