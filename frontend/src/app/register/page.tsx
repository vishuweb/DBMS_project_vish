'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  Grid,
  MenuItem,
  Step,
  StepLabel,
  Stepper,
  TextField,
  Typography,
  Avatar,
  IconButton
} from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import InstagramIcon from '@mui/icons-material/Instagram';
import api from '@/lib/api';
import { COUNTRIES } from '@/lib/countries';



const stepsList = [
  'Email Verification',
  'Recruiter Details',
  'Company Profile',
  'Contact Details',
];

type FormState = {
  draft_id: string | null;

  company_email: string;
  otp: string;
  email_verified: boolean;

  recruiter_name: string;
  recruiter_designation: string;
  recruiter_phone_code: string;
  recruiter_phone: string;
  recruiter_alt_phone_code: string;
  recruiter_alt_phone: string;
  password: string;
  password_confirmation: string;

  company_name: string;
  website: string;
  postal_address: string;
  employee_count: string;
  sector: string;
  company_type: string;
  date_of_establishment: string;
  annual_turnover: string;
  linkedin_url: string;
  industry_tags: string;
  hq_country: string;
  hq_city: string;
  nature_of_business: string;
  about_company: string;
  logo: File | null;

  head_ta_name: string;
  head_ta_designation: string;
  head_ta_email: string;
  head_ta_phone_code: string;
  head_ta_phone: string;
  head_ta_landline: string;

  poc1_name: string;
  poc1_designation: string;
  poc1_email: string;
  poc1_phone_code: string;
  poc1_phone: string;
  poc1_landline: string;

  poc2_name: string;
  poc2_designation: string;
  poc2_email: string;
  poc2_phone_code: string;
  poc2_phone: string;
  poc2_landline: string;
};

const MOBILE_REGEX = /^\d{6,14}$/;
const MOBILE_FIELDS: (keyof FormState)[] = [
  'recruiter_phone',
  'recruiter_alt_phone',
  'head_ta_phone',
  'poc1_phone',
  'poc2_phone',
];

const initialForm: FormState = {
  draft_id: null,

  company_email: '',
  otp: '',
  email_verified: false,

  recruiter_name: '',
  recruiter_designation: '',
  recruiter_phone_code: '+91',
  recruiter_phone: '',
  recruiter_alt_phone_code: '+91',
  recruiter_alt_phone: '',
  password: '',
  password_confirmation: '',

  company_name: '',
  website: '',
  postal_address: '',
  employee_count: '',
  sector: '',
  company_type: '',
  date_of_establishment: '',
  annual_turnover: '',
  linkedin_url: '',
  industry_tags: '',
  hq_country: '',
  hq_city: '',
  nature_of_business: '',
  about_company: '',
  logo: null,

  head_ta_name: '',
  head_ta_designation: '',
  head_ta_email: '',
  head_ta_phone_code: '+91',
  head_ta_phone: '',
  head_ta_landline: '',

  poc1_name: '',
  poc1_designation: '',
  poc1_email: '',
  poc1_phone_code: '+91',
  poc1_phone: '',
  poc1_landline: '',

  poc2_name: '',
  poc2_designation: '',
  poc2_email: '',
  poc2_phone_code: '+91',
  poc2_phone: '',
  poc2_landline: '',
};

export default function RegisterPage() {
  const router = useRouter();
  const [activeStep, setActiveStep] = useState(0);
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState('');
  const [generalError, setGeneralError] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [draftLoading, setDraftLoading] = useState(false);

  const canAutosave = useMemo(() => {
    return form.email_verified && !!form.company_email;
  }, [form.email_verified, form.company_email]);

  const handleChange =
    (field: keyof FormState) =>
      (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const rawValue = event.target.value;
        const value = MOBILE_FIELDS.includes(field)
          ? rawValue.replace(/\D/g, '').slice(0, 14)
          : rawValue;

        setForm((prev) => ({
          ...prev,
          [field]: value,
        }));
      };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    setForm((prev) => ({
      ...prev,
      logo: file,
    }));
  };

  const handlePhoneCodeChange = (field: keyof FormState) => (event: any, newValue: any) => {
    setForm((prev) => ({
      ...prev,
      [field]: newValue ? newValue.code : '+91',
    }));
  };

  const isStrongPassword = (password: string) => {
    const hasMinLength = password.length >= 8;
    const hasLetter = /[A-Za-z]/.test(password);
    const hasDigit = /\d/.test(password);

    return hasMinLength && hasLetter && hasDigit;
  };

  const isValidMobile = (value: string) => MOBILE_REGEX.test(value.trim());

  const validateStep = () => {
    const newErrors: Record<string, string> = {};

    if (activeStep === 0) {
      if (!form.company_email.trim()) {
        newErrors.company_email = 'Company email is required';
      }
      if (!form.email_verified) {
        newErrors.otp = 'Please verify your email with OTP before proceeding';
      }
    }

    if (activeStep === 1) {
      if (!form.recruiter_name.trim()) {
        newErrors.recruiter_name = 'Full name is required';
      }

      if (!form.recruiter_designation.trim()) {
        newErrors.recruiter_designation = 'Designation is required';
      }

      if (!form.recruiter_phone.trim()) {
        newErrors.recruiter_phone = 'Contact number is required';
      } else if (!isValidMobile(form.recruiter_phone)) {
        newErrors.recruiter_phone = 'Enter a valid mobile number (6-14 digits)';
      }

      if (form.recruiter_alt_phone.trim() && !isValidMobile(form.recruiter_alt_phone)) {
        newErrors.recruiter_alt_phone = 'Enter a valid mobile number (6-14 digits)';
      }

      if (!form.password.trim()) {
        newErrors.password = 'Password is required';
      } else if (!isStrongPassword(form.password)) {
        newErrors.password =
          'Password must be at least 8 characters long and contain both letters and digits';
      }

      if (!form.password_confirmation.trim()) {
        newErrors.password_confirmation = 'Confirm password is required';
      }

      if (
        form.password &&
        form.password_confirmation &&
        form.password !== form.password_confirmation
      ) {
        newErrors.password_confirmation = 'Passwords do not match';
      }
    }

    if (activeStep === 2) {
      if (!form.company_name.trim()) newErrors.company_name = 'Company name is required';
      if (!form.website.trim()) newErrors.website = 'Website is required';
      if (!form.postal_address.trim()) newErrors.postal_address = 'Postal address is required';
      if (!form.employee_count.trim()) newErrors.employee_count = 'No. of employees is required';
      if (!form.sector.trim()) newErrors.sector = 'Sector is required';
      if (!form.company_type.trim()) newErrors.company_type = 'Category / Org Type is required';
      if (!form.about_company.trim()) newErrors.about_company = 'Company description is required';
    }

    if (activeStep === 3) {
      if (!form.head_ta_name.trim()) newErrors.head_ta_name = 'Head Talent Acquisition name is required';
      if (!form.head_ta_designation.trim()) newErrors.head_ta_designation = 'Head Talent Acquisition designation is required';
      if (!form.head_ta_email.trim()) newErrors.head_ta_email = 'Head Talent Acquisition email is required';
      if (!form.head_ta_phone.trim()) newErrors.head_ta_phone = 'Head Talent Acquisition mobile is required';
      else if (!isValidMobile(form.head_ta_phone)) newErrors.head_ta_phone = 'Enter a valid mobile number (6-14 digits)';

      if (!form.poc1_name.trim()) newErrors.poc1_name = 'Primary contact name is required';
      if (!form.poc1_designation.trim()) newErrors.poc1_designation = 'Primary contact designation is required';
      if (!form.poc1_email.trim()) newErrors.poc1_email = 'Primary contact email is required';
      if (!form.poc1_phone.trim()) newErrors.poc1_phone = 'Primary contact mobile is required';
      else if (!isValidMobile(form.poc1_phone)) newErrors.poc1_phone = 'Enter a valid mobile number (6-14 digits)';

      if (form.poc2_email && !form.poc2_name.trim()) {
        newErrors.poc2_name = 'Secondary contact name is required if email is entered';
      }
      if (form.poc2_name && !form.poc2_email.trim()) {
        newErrors.poc2_email = 'Secondary contact email is required if name is entered';
      }

      if (form.poc2_phone.trim() && !isValidMobile(form.poc2_phone)) {
        newErrors.poc2_phone = 'Enter a valid mobile number (6-14 digits)';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const loadDraft = async (email: string) => {
    try {
      setDraftLoading(true);
      const response = await api.get('/registration/draft', {
        params: { email },
      });

      if (response.data?.draft) {
        const draft = response.data.draft;

        const sanitizedData = { ...draft.form_data };
        Object.keys(sanitizedData).forEach(key => {
          if (sanitizedData[key] === null) {
            sanitizedData[key] = '';
          }
        });

        setForm((prev) => ({
          ...prev,
          ...sanitizedData,
          draft_id: draft.id,
          company_email: draft.email,
          email_verified: draft.email_verified,
          otp: '',
          logo: null,
        }));

        setActiveStep(draft.current_step ?? 1);
      }
    } catch {
    } finally {
      setDraftLoading(false);
    }
  };

  const sendOtp = async () => {
    setGeneralError('');
    setSuccess('');

    if (!form.company_email.trim()) {
      setErrors({ company_email: 'Company email is required' });
      return;
    }

    try {
      setOtpLoading(true);
      const response = await api.post('/registration/send-otp', {
        email: form.company_email,
      });

      setSuccess(response.data.message || 'OTP sent successfully');
    } catch (error: any) {
      setGeneralError(error.response?.data?.message || 'Failed to send OTP');
    } finally {
      setOtpLoading(false);
    }
  };

  const verifyOtp = async () => {
    setGeneralError('');
    setSuccess('');

    if (!form.company_email.trim()) {
      setErrors({ company_email: 'Company email is required' });
      return;
    }

    if (!form.otp.trim()) {
      setErrors({ otp: 'OTP is required' });
      return;
    }

    try {
      setVerifyLoading(true);

      const response = await api.post('/registration/verify-otp', {
        email: form.company_email,
        otp: form.otp,
      });

      setForm((prev) => ({
        ...prev,
        email_verified: true,
        draft_id: response.data.draft_id || prev.draft_id,
      }));

      setSuccess(response.data.message || 'Email verified successfully');

      await loadDraft(form.company_email);
      setActiveStep(1);
    } catch (error: any) {
      setGeneralError(error.response?.data?.message || 'OTP verification failed');
    } finally {
      setVerifyLoading(false);
    }
  };

  const saveDraft = async (stepToSave?: number) => {
    if (!canAutosave) return;

    try {
      await api.post('/registration/save-draft', {
        draft_id: form.draft_id,
        email: form.company_email,
        current_step: stepToSave ?? activeStep,
        form_data: {
          ...form,
          logo: null,
          otp: '',
        },
        email_verified: form.email_verified,
      });
    } catch {
    }
  };

  useEffect(() => {
    if (!canAutosave || activeStep === 0) return;

    const timer = setTimeout(() => {
      saveDraft();
    }, 1000);

    return () => clearTimeout(timer);
  }, [form, activeStep, canAutosave]);

  const handleNext = async () => {
    setGeneralError('');
    setSuccess('');

    if (!validateStep()) return;

    await saveDraft(activeStep);
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = async () => {
    setErrors({});
    setGeneralError('');
    setSuccess('');

    await saveDraft(activeStep);
    setActiveStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    setGeneralError('');
    setSuccess('');

    if (!validateStep()) return;

    try {
      setLoading(true);

      const payload = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        if (key === 'logo') return;
        if (value === null || value === undefined) return;

        if (MOBILE_FIELDS.includes(key as keyof FormState)) {
          const codeKey = `${key}_code` as keyof FormState;
          const code = form[codeKey] || '+91';
          if (String(value).trim() !== '') {
            payload.append(key, `${code} ${value}`);
          } else {
            payload.append(key, '');
          }
        } else if (!key.endsWith('_code')) {
          payload.append(key, String(value));
        }
      });

      if (form.logo) {
        payload.append('logo', form.logo);
      }

      const response = await api.post('/registration/submit', payload, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setSuccess(response.data.message || 'Registration successful');

      if (response.data.user) {
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }

      router.push('/dashboard');
    } catch (error: any) {
      if (error.response?.data?.errors) {
        const backendErrors = error.response.data.errors;
        const flatErrors: Record<string, string> = {};

        Object.keys(backendErrors).forEach((key) => {
          flatErrors[key] = backendErrors[key][0];
        });

        setErrors(flatErrors);
      } else {
        setGeneralError(error.response?.data?.message || 'Registration failed');
      }
    } finally {
      setLoading(false);
    }
  };

  const textFieldSx = { '& .MuiOutlinedInput-root': { borderRadius: 2 } };

  const renderEmailStep = () => (
    <>
      <TextField
        fullWidth
        label="Company Email Address"
        margin="normal"
        value={form.company_email}
        onChange={handleChange('company_email')}
        error={!!errors.company_email}
        helperText={errors.company_email}
        sx={textFieldSx}
      />

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1, mb: 2 }}>
        <Button
          variant="contained"
          onClick={sendOtp}
          disabled={otpLoading}
          sx={{ bgcolor: 'primary.main', textTransform: 'none', borderRadius: 2, px: 3, py: 1 }}
        >
          {otpLoading ? 'Sending OTP...' : 'Send OTP'}
        </Button>
        {draftLoading && <CircularProgress size={24} sx={{ color: 'primary.main' }} />}
      </Box>

      <TextField
        fullWidth
        label="Enter OTP"
        margin="normal"
        value={form.otp}
        onChange={handleChange('otp')}
        error={!!errors.otp}
        helperText={errors.otp}
        sx={textFieldSx}
      />

      <Button
        fullWidth
        variant="contained"
        sx={{ mt: 3, py: 1.5, borderRadius: 10, fontWeight: 600, bgcolor: 'primary.main', textTransform: 'none', fontSize: '1rem' }}
        onClick={verifyOtp}
        disabled={verifyLoading}
      >
        {verifyLoading ? <CircularProgress size={24} color="inherit" /> : 'Verify & Proceed'}
      </Button>
    </>
  );

  const renderRecruiterStep = () => (
    <>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Full Name of Recruiter" margin="normal" value={form.recruiter_name} onChange={handleChange('recruiter_name')} error={!!errors.recruiter_name} helperText={errors.recruiter_name} sx={textFieldSx} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Designation" margin="normal" value={form.recruiter_designation} onChange={handleChange('recruiter_designation')} error={!!errors.recruiter_designation} helperText={errors.recruiter_designation} sx={textFieldSx} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Autocomplete
              options={COUNTRIES}
              getOptionLabel={(option) => option.code}
              isOptionEqualToValue={(option, value) => option.name === value.name}
              filterOptions={(options, { inputValue }) => {
                const q = inputValue.toLowerCase();
                return options.filter(o => o.name.toLowerCase().includes(q) || o.code.includes(q));
              }}
              renderOption={(props, option) => {
                const { key, ...rest } = props as any;
                return (
                  <li key={option.name} {...rest}>
                    {option.name} ({option.code})
                  </li>
                );
              }}
              slotProps={{ paper: { sx: { width: 'max-content', minWidth: '100%' } } }}
              value={COUNTRIES.find(c => c.code === form.recruiter_phone_code) || COUNTRIES.find(c => c.code === '+91') || undefined}
              onChange={handlePhoneCodeChange('recruiter_phone_code')}
              disableClearable
              sx={{ minWidth: 100 }}
              renderInput={(params) => <TextField {...params} label="Code" sx={textFieldSx} margin="normal" />}
            />
            <TextField fullWidth label="Contact Number" margin="normal" value={form.recruiter_phone} onChange={handleChange('recruiter_phone')} error={!!errors.recruiter_phone} helperText={errors.recruiter_phone} sx={textFieldSx} inputProps={{ maxLength: 14, inputMode: 'numeric', pattern: '[0-9]*' }} />
          </Box>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Autocomplete
              options={COUNTRIES}
              getOptionLabel={(option) => option.code}
              isOptionEqualToValue={(option, value) => option.name === value.name}
              filterOptions={(options, { inputValue }) => {
                const q = inputValue.toLowerCase();
                return options.filter(o => o.name.toLowerCase().includes(q) || o.code.includes(q));
              }}
              renderOption={(props, option) => {
                const { key, ...rest } = props as any;
                return (
                  <li key={option.name} {...rest}>
                    {option.name} ({option.code})
                  </li>
                );
              }}
              slotProps={{ paper: { sx: { width: 'max-content', minWidth: '100%' } } }}
              value={COUNTRIES.find(c => c.code === form.recruiter_alt_phone_code) || COUNTRIES.find(c => c.code === '+91') || undefined}
              onChange={handlePhoneCodeChange('recruiter_alt_phone_code')}
              disableClearable
              sx={{ minWidth: 100 }}
              renderInput={(params) => <TextField {...params} label="Code" sx={textFieldSx} margin="normal" />}
            />
            <TextField fullWidth label="Alternative Mobile" margin="normal" value={form.recruiter_alt_phone} onChange={handleChange('recruiter_alt_phone')} error={!!errors.recruiter_alt_phone} helperText={errors.recruiter_alt_phone} sx={textFieldSx} inputProps={{ maxLength: 14, inputMode: 'numeric', pattern: '[0-9]*' }} />
          </Box>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            fullWidth
            type="password"
            label="Password"
            margin="normal"
            value={form.password}
            onChange={handleChange('password')}
            error={!!errors.password}
            helperText={errors.password}
            sx={{ ...textFieldSx, mb: 0.5 }}
          />
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', ml: 1, mb: 1 }}>
            * Must be at least 8 characters and include both letters and digits
          </Typography>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth type="password" label="Confirm Password" margin="normal" value={form.password_confirmation} onChange={handleChange('password_confirmation')} error={!!errors.password_confirmation} helperText={errors.password_confirmation} sx={textFieldSx} />
        </Grid>
      </Grid>
    </>
  );

  const renderCompanyStep = () => (
    <>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Company Name" margin="normal" value={form.company_name} onChange={handleChange('company_name')} error={!!errors.company_name} helperText={errors.company_name} sx={textFieldSx} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Website" margin="normal" value={form.website} onChange={handleChange('website')} error={!!errors.website} helperText={errors.website} sx={textFieldSx} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth label="Postal Address" margin="normal" multiline rows={3} value={form.postal_address} onChange={handleChange('postal_address')} error={!!errors.postal_address} helperText={errors.postal_address} sx={textFieldSx} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="No. of Employees" margin="normal" value={form.employee_count} onChange={handleChange('employee_count')} error={!!errors.employee_count} helperText={errors.employee_count} sx={textFieldSx} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Sector" margin="normal" value={form.sector} onChange={handleChange('sector')} error={!!errors.sector} helperText={errors.sector} sx={textFieldSx} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField select fullWidth label="Category / Org Type" margin="normal" value={form.company_type} onChange={handleChange('company_type')} error={!!errors.company_type} helperText={errors.company_type} sx={textFieldSx}>
            <MenuItem value="Private">Private</MenuItem>
            <MenuItem value="Government">Government</MenuItem>
            <MenuItem value="NGO">NGO</MenuItem>
            <MenuItem value="Startup">Startup</MenuItem>
            <MenuItem value="MNC">MNC</MenuItem>
            <MenuItem value="Other">Other</MenuItem>
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth type="date" label="Date of Establishment" margin="normal" InputLabelProps={{ shrink: true }} value={form.date_of_establishment} onChange={handleChange('date_of_establishment')} sx={textFieldSx} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Annual Turnover" margin="normal" value={form.annual_turnover} onChange={handleChange('annual_turnover')} sx={textFieldSx} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="LinkedIn / Social URL" margin="normal" value={form.linkedin_url} onChange={handleChange('linkedin_url')} sx={textFieldSx} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth label="Industry Sector Tags (comma separated)" margin="normal" value={form.industry_tags} onChange={handleChange('industry_tags')} sx={textFieldSx} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="HQ Country" margin="normal" value={form.hq_country} onChange={handleChange('hq_country')} sx={textFieldSx} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="HQ City" margin="normal" value={form.hq_city} onChange={handleChange('hq_city')} sx={textFieldSx} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth label="Nature of Business" margin="normal" value={form.nature_of_business} onChange={handleChange('nature_of_business')} sx={textFieldSx} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth label="Company Description" margin="normal" multiline rows={4} value={form.about_company} onChange={handleChange('about_company')} error={!!errors.about_company} helperText={errors.about_company} sx={textFieldSx} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <Button variant="outlined" component="label" sx={{ color: 'primary.main', borderColor: 'primary.main', textTransform: 'none', borderRadius: 2 }}>
            Upload Company Logo
            <input hidden type="file" accept="image/*" onChange={handleFileChange} />
          </Button>
          {form.logo && (
            <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
              Selected file: {form.logo.name}
            </Typography>
          )}
        </Grid>
      </Grid>
    </>
  );

  const renderContactStep = () => (
    <>
      <Typography variant="subtitle1" fontWeight={700} sx={{ mt: 1, mb: 1, color: 'primary.main' }}>
        Head Talent Acquisition
      </Typography>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="Full Name" margin="dense" value={form.head_ta_name} onChange={handleChange('head_ta_name')} error={!!errors.head_ta_name} helperText={errors.head_ta_name} sx={textFieldSx} /></Grid>
        <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="Designation" margin="dense" value={form.head_ta_designation} onChange={handleChange('head_ta_designation')} error={!!errors.head_ta_designation} helperText={errors.head_ta_designation} sx={textFieldSx} /></Grid>
        <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="Email Address" margin="dense" value={form.head_ta_email} onChange={handleChange('head_ta_email')} error={!!errors.head_ta_email} helperText={errors.head_ta_email} sx={textFieldSx} /></Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Autocomplete
              options={COUNTRIES}
              getOptionLabel={(option) => option.code}
              isOptionEqualToValue={(option, value) => option.name === value.name}
              filterOptions={(options, { inputValue }) => {
                const q = inputValue.toLowerCase();
                return options.filter(o => o.name.toLowerCase().includes(q) || o.code.includes(q));
              }}
              renderOption={(props, option) => {
                const { key, ...rest } = props as any;
                return (
                  <li key={option.name} {...rest}>
                    {option.name} ({option.code})
                  </li>
                );
              }}
              slotProps={{ paper: { sx: { width: 'max-content', minWidth: '100%' } } }}
              value={COUNTRIES.find(c => c.code === form.head_ta_phone_code) || COUNTRIES.find(c => c.code === '+91') || undefined}
              onChange={handlePhoneCodeChange('head_ta_phone_code')}
              disableClearable
              sx={{ minWidth: 160 }}
              renderInput={(params) => <TextField {...params} label="Code" sx={textFieldSx} margin="dense" />}
            />
            <TextField fullWidth label="Mobile Number" margin="dense" value={form.head_ta_phone} onChange={handleChange('head_ta_phone')} error={!!errors.head_ta_phone} helperText={errors.head_ta_phone} sx={textFieldSx} inputProps={{ maxLength: 14, inputMode: 'numeric', pattern: '[0-9]*' }} />
          </Box>
        </Grid>
        <Grid size={{ xs: 12 }}><TextField fullWidth label="Landline (Optional)" margin="dense" value={form.head_ta_landline} onChange={handleChange('head_ta_landline')} sx={textFieldSx} /></Grid>
      </Grid>

      <Typography variant="subtitle1" fontWeight={700} sx={{ mt: 4, mb: 1, color: 'primary.main' }}>
        Primary Contact (PoC 1)
      </Typography>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="Full Name" margin="dense" value={form.poc1_name} onChange={handleChange('poc1_name')} error={!!errors.poc1_name} helperText={errors.poc1_name} sx={textFieldSx} /></Grid>
        <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="Designation" margin="dense" value={form.poc1_designation} onChange={handleChange('poc1_designation')} error={!!errors.poc1_designation} helperText={errors.poc1_designation} sx={textFieldSx} /></Grid>
        <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="Email Address" margin="dense" value={form.poc1_email} onChange={handleChange('poc1_email')} error={!!errors.poc1_email} helperText={errors.poc1_email} sx={textFieldSx} /></Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Autocomplete
              options={COUNTRIES}
              getOptionLabel={(option) => option.code}
              isOptionEqualToValue={(option, value) => option.name === value.name}
              filterOptions={(options, { inputValue }) => {
                const q = inputValue.toLowerCase();
                return options.filter(o => o.name.toLowerCase().includes(q) || o.code.includes(q));
              }}
              renderOption={(props, option) => {
                const { key, ...rest } = props as any;
                return (
                  <li key={option.name} {...rest}>
                    {option.name} ({option.code})
                  </li>
                );
              }}
              slotProps={{ paper: { sx: { width: 'max-content', minWidth: '100%' } } }}
              value={COUNTRIES.find(c => c.code === form.poc1_phone_code) || COUNTRIES.find(c => c.code === '+91') || undefined}
              onChange={handlePhoneCodeChange('poc1_phone_code')}
              disableClearable
              sx={{ minWidth: 160 }}
              renderInput={(params) => <TextField {...params} label="Code" sx={textFieldSx} margin="dense" />}
            />
            <TextField fullWidth label="Mobile Number" margin="dense" value={form.poc1_phone} onChange={handleChange('poc1_phone')} error={!!errors.poc1_phone} helperText={errors.poc1_phone} sx={textFieldSx} inputProps={{ maxLength: 14, inputMode: 'numeric', pattern: '[0-9]*' }} />
          </Box>
        </Grid>
        <Grid size={{ xs: 12 }}><TextField fullWidth label="Landline (Optional)" margin="dense" value={form.poc1_landline} onChange={handleChange('poc1_landline')} sx={textFieldSx} /></Grid>
      </Grid>

      <Typography variant="subtitle1" fontWeight={700} sx={{ mt: 4, mb: 1, color: 'text.secondary' }}>
        Secondary Contact (PoC 2) — Optional
      </Typography>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="Full Name" margin="dense" value={form.poc2_name} onChange={handleChange('poc2_name')} error={!!errors.poc2_name} helperText={errors.poc2_name} sx={textFieldSx} /></Grid>
        <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="Designation" margin="dense" value={form.poc2_designation} onChange={handleChange('poc2_designation')} sx={textFieldSx} /></Grid>
        <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="Email Address" margin="dense" value={form.poc2_email} onChange={handleChange('poc2_email')} error={!!errors.poc2_email} helperText={errors.poc2_email} sx={textFieldSx} /></Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Autocomplete
              options={COUNTRIES}
              getOptionLabel={(option) => option.code}
              isOptionEqualToValue={(option, value) => option.name === value.name}
              filterOptions={(options, { inputValue }) => {
                const q = inputValue.toLowerCase();
                return options.filter(o => o.name.toLowerCase().includes(q) || o.code.includes(q));
              }}
              renderOption={(props, option) => {
                const { key, ...rest } = props as any;
                return (
                  <li key={option.name} {...rest}>
                    {option.name} ({option.code})
                  </li>
                );
              }}
              slotProps={{ paper: { sx: { width: 'max-content', minWidth: '100%' } } }}
              value={COUNTRIES.find(c => c.code === form.poc2_phone_code) || COUNTRIES.find(c => c.code === '+91') || undefined}
              onChange={handlePhoneCodeChange('poc2_phone_code')}
              disableClearable
              sx={{ minWidth: 160 }}
              renderInput={(params) => <TextField {...params} label="Code" sx={textFieldSx} margin="dense" />}
            />
            <TextField fullWidth label="Mobile Number" margin="dense" value={form.poc2_phone} onChange={handleChange('poc2_phone')} error={!!errors.poc2_phone} helperText={errors.poc2_phone} sx={textFieldSx} inputProps={{ maxLength: 14, inputMode: 'numeric', pattern: '[0-9]*' }} />
          </Box>
        </Grid>
        <Grid size={{ xs: 12 }}><TextField fullWidth label="Landline (Optional)" margin="dense" value={form.poc2_landline} onChange={handleChange('poc2_landline')} sx={textFieldSx} /></Grid>
      </Grid>
    </>
  );

  const renderStepContent = () => {
    if (activeStep === 0) return renderEmailStep();
    if (activeStep === 1) return renderRecruiterStep();
    if (activeStep === 2) return renderCompanyStep();
    return renderContactStep();
  };

  // Content for the left sidebar steps
  const sidebarInfo = [
    {
      pill: 'INVITATION',
      title: 'Invitation & Expression of Interest',
      desc: 'CDC sends invitations with relevant information. You may also directly reach out at placement@admin.iitism.ac.in to initiate recruitment.',
    },
    {
      pill: 'REGISTRATION',
      title: 'Company Registration & JNF/INF Submission',
      desc: 'Register on the portal and fill out the Job Notification Form (JNF) or Internship Notification Form (INF). Upon verification, you receive login credentials.',
    },
    {
      pill: 'SELECTION',
      title: 'Shortlisting, Interviews & Offers',
      desc: 'Once the JNF/INF is frozen and visible to students, eligible candidates apply. Companies shortlist via CVs, Test, or GD.',
    }
  ];

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

      {/* Header Bar */}
      <Box
        sx={{
          bgcolor: 'primary.main',
          color: 'white',
          px: { xs: 2, md: 6 },
          py: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid rgba(255,255,255,0.1)'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar src="/images/cenetaryLogo.png" alt="IIT ISM Logo" sx={{ width: 48, height: 48, bgcolor: 'white' }} />
          <Box>
            <Typography variant="subtitle1" fontWeight={700} sx={{ lineHeight: 1.2 }}>
              Career Development Centre
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>
              IIT (ISM) Dhanbad
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <IconButton sx={{ color: 'white', border: '1px solid rgba(255,255,255,0.3)' }} size="small">
            <LinkedInIcon fontSize="small" />
          </IconButton>
          <IconButton sx={{ color: 'white', border: '1px solid rgba(255,255,255,0.3)' }} size="small">
            <InstagramIcon fontSize="small" />
          </IconButton>
          <Button
            variant="contained"
            sx={{
              bgcolor: 'white',
              color: 'primary.main',
              '&:hover': { bgcolor: '#f0f0f0' },
              borderRadius: 5,
              textTransform: 'none',
              fontWeight: 600,
              px: 3
            }}
          >
            Contact Us
          </Button>
        </Box>
      </Box>

      {/* Main Content Split - STRICT FLEXBOX */}
      <Box sx={{ display: 'flex', flexGrow: 1, flexDirection: { xs: 'column', md: 'row' } }}>

        {/* Left Side - Information Pane */}
        <Box
          sx={{
            width: { xs: '100%', md: '45%' },
            bgcolor: 'primary.main',
            color: 'white',
            p: { xs: 4, md: 8 },
            display: { xs: 'none', md: 'block' } // Hides on mobile
          }}
        >
          <Typography variant="h3" fontWeight={700} fontFamily="serif" gutterBottom>
            Join the CDC<br />Network
          </Typography>
          <Typography variant="subtitle1" sx={{ color: 'rgba(255,255,255,0.8)', mb: 6 }}>
            Partner with IIT (ISM) Dhanbad to recruit top-tier talent.
          </Typography>

          <Box sx={{ position: 'relative' }}>
            {/* Vertical Connecting Line */}
            <Box sx={{ position: 'absolute', top: 20, bottom: 20, left: 19, width: 2, bgcolor: 'rgba(255,255,255,0.2)', zIndex: 0 }} />

            {sidebarInfo.map((step, index) => (
              <Box key={index} sx={{ display: 'flex', mb: 6, position: 'relative', zIndex: 1 }}>
                <Box sx={{ width: 40, height: 40, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'primary.main', flexShrink: 0, mr: 3 }}>
                  <Typography fontWeight={600}>{index + 1}</Typography>
                </Box>
                <Box>
                  <Box sx={{ display: 'inline-block', bgcolor: 'rgba(255,255,255,0.1)', px: 1.5, py: 0.5, borderRadius: 1, mb: 1 }}>
                    <Typography variant="caption" fontWeight={700} letterSpacing={1}>{step.pill}</Typography>
                  </Box>
                  <Typography variant="h6" fontWeight={700} gutterBottom sx={{ fontSize: '1.1rem' }}>{step.title}</Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.6 }}>{step.desc}</Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>

        {/* Right Side - Registration Form */}
        <Box
          sx={{
            width: { xs: '100%', md: '55%' },
            display: 'flex',
            justifyContent: 'center',
            p: { xs: 3, sm: 5, md: 8 },
            bgcolor: 'white',
          }}
        >
          <Box sx={{ maxWidth: 650, width: '100%' }}>

            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Button component={Link} href="/login" startIcon={<ArrowBack />} sx={{ textTransform: 'none', fontWeight: 600, color: 'text.secondary' }}>
                Back to Login
              </Button>
            </Box>

            <Typography variant="h3" fontWeight={700} fontFamily="serif" gutterBottom>
              Create Account
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
              Register your company to access the recruitment portal.
            </Typography>

            <Stepper
              activeStep={activeStep}
              alternativeLabel
              sx={{
                mb: 5,
                '& .MuiStepIcon-root.Mui-active': { color: 'primary.main' },
                '& .MuiStepIcon-root.Mui-completed': { color: 'primary.main' },
              }}
            >
              {stepsList.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>

            {success && <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>{success}</Alert>}
            {generalError && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{generalError}</Alert>}

            {/* Render Form based on Step */}
            <Box sx={{ minHeight: '300px' }}>
              {renderStepContent()}
            </Box>

            {/* Stepper Navigation Buttons */}
            {activeStep > 0 && (
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 5, pt: 3, borderTop: '1px solid #eee' }}>
                <Button
                  onClick={handleBack}
                  variant="outlined"
                  sx={{ borderRadius: 10, px: 4, textTransform: 'none', fontWeight: 600, color: 'text.primary', borderColor: '#ccc' }}
                >
                  Back
                </Button>

                {activeStep < 3 ? (
                  <Button
                    variant="contained"
                    onClick={handleNext}
                    sx={{ bgcolor: 'primary.main', borderRadius: 10, px: 5, textTransform: 'none', fontWeight: 600 }}
                  >
                    Next Step
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    onClick={handleSubmit}
                    disabled={loading}
                    sx={{ bgcolor: 'primary.main', borderRadius: 10, px: 5, textTransform: 'none', fontWeight: 600 }}
                  >
                    {loading ? <CircularProgress size={24} color="inherit" /> : 'Complete Registration'}
                  </Button>
                )}
              </Box>
            )}

          </Box>
        </Box>

      </Box>
    </Box>
  );
}
