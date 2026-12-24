'use client';

import { useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  CircularProgress,
  IconButton,
  TextField,
  Typography,
} from '@mui/material';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import InstagramIcon from '@mui/icons-material/Instagram';
import api from '@/lib/api';

type FormState = {
  email: string;
  otp: string;
  password: string;
  password_confirmation: string;
};

const initialForm: FormState = {
  email: '',
  otp: '',
  password: '',
  password_confirmation: '',
};



export default function ForgotPasswordPage() {
  const router = useRouter();

  const [step, setStep] = useState(0);
  const [verificationToken, setVerificationToken] = useState('');
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState('');
  const [generalError, setGeneralError] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  const isStrongPassword = (password: string) => {
    const hasMinLength = password.length >= 8;
    const hasLetter = /[A-Za-z]/.test(password);
    const hasDigit = /\d/.test(password);

    return hasMinLength && hasLetter && hasDigit;
  };

  const handleChange =
    (field: keyof FormState) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({
        ...prev,
        [field]: event.target.value,
      }));

      setErrors((prev) => ({
        ...prev,
        [field]: '',
      }));
    };

  const sendOtp = async () => {
    setGeneralError('');
    setSuccess('');
    setErrors({});

    if (!form.email.trim()) {
      setErrors({ email: 'Email is required' });
      return;
    }

    try {
      setOtpLoading(true);

      const response = await api.post('/auth/forgot-password/send-otp', {
        email: form.email,
      });

      setSuccess(response.data.message || 'OTP sent successfully');
      setStep(1);
    } catch (error: any) {
      if (error.response?.data?.errors) {
        const backendErrors = error.response.data.errors;
        const flatErrors: Record<string, string> = {};

        Object.keys(backendErrors).forEach((key) => {
          flatErrors[key] = backendErrors[key][0];
        });

        setErrors(flatErrors);
      } else {
        setGeneralError(error.response?.data?.message || 'Failed to send OTP');
      }
    } finally {
      setOtpLoading(false);
    }
  };

  const verifyOtp = async () => {
    setGeneralError('');
    setSuccess('');
    setErrors({});

    const newErrors: Record<string, string> = {};

    if (!form.email.trim()) newErrors.email = 'Email is required';
    if (!form.otp.trim()) newErrors.otp = 'OTP is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setVerifyLoading(true);

      const response = await api.post('/auth/forgot-password/verify-otp', {
        email: form.email,
        otp: form.otp,
      });

      setVerificationToken(response.data.verification_token);
      setSuccess(response.data.message || 'OTP verified successfully');
      setStep(2);
    } catch (error: any) {
      if (error.response?.data?.errors) {
        const backendErrors = error.response.data.errors;
        const flatErrors: Record<string, string> = {};

        Object.keys(backendErrors).forEach((key) => {
          flatErrors[key] = backendErrors[key][0];
        });

        setErrors(flatErrors);
      } else {
        setGeneralError(error.response?.data?.message || 'OTP verification failed');
      }
    } finally {
      setVerifyLoading(false);
    }
  };

  const resetPassword = async () => {
    setGeneralError('');
    setSuccess('');
    setErrors({});

    const newErrors: Record<string, string> = {};

    if (!form.password.trim()) {
      newErrors.password = 'Password is required';
    } else if (!isStrongPassword(form.password)) {
      newErrors.password = 'Password must be at least 8 characters long and contain both letters and digits';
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

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setResetLoading(true);

      const response = await api.post('/auth/forgot-password/reset-password', {
        email: form.email,
        verification_token: verificationToken,
        password: form.password,
        password_confirmation: form.password_confirmation,
      });

      setSuccess(response.data.message || 'Password reset successfully');

      setTimeout(() => {
        router.push('/login');
      }, 1200);
    } catch (error: any) {
      if (error.response?.data?.errors) {
        const backendErrors = error.response.data.errors;
        const flatErrors: Record<string, string> = {};

        Object.keys(backendErrors).forEach((key) => {
          flatErrors[key] = backendErrors[key][0];
        });

        setErrors(flatErrors);
      } else {
        setGeneralError(error.response?.data?.message || 'Password reset failed');
      }
    } finally {
      setResetLoading(false);
    }
  };

  const steps = [
    {
      pill: 'STEP 1',
      title: 'Enter Registered Email',
      desc: 'Provide the work email address associated with your recruiter account to begin the password recovery process.',
    },
    {
      pill: 'STEP 2',
      title: 'Verify OTP',
      desc: 'Enter the one-time password sent to your email address to verify your identity securely.',
    },
    {
      pill: 'STEP 3',
      title: 'Set New Password',
      desc: 'Choose a strong new password and confirm it to regain access to the CDC recruiter portal.',
    },
  ];

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Box
        sx={{
          bgcolor: 'primary.main',
          color: 'white',
          px: { xs: 2, md: 6 },
          py: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            src="/images/cenetaryLogo.png"
            alt="IIT ISM Logo"
            sx={{ width: 48, height: 48, bgcolor: 'white' }}
          />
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
          <IconButton
            sx={{ color: 'white', border: '1px solid rgba(255,255,255,0.3)' }}
            size="small"
          >
            <LinkedInIcon fontSize="small" />
          </IconButton>
          <IconButton
            sx={{ color: 'white', border: '1px solid rgba(255,255,255,0.3)' }}
            size="small"
          >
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
              px: 3,
            }}
          >
            Contact Us
          </Button>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexGrow: 1, flexDirection: { xs: 'column', md: 'row' } }}>
        <Box
          sx={{
            width: { xs: '100%', md: '50%' },
            bgcolor: 'primary.main',
            color: 'white',
            p: { xs: 4, md: 8, lg: 12 },
            display: { xs: 'none', md: 'block' },
          }}
        >
          <Typography variant="h3" fontWeight={700} fontFamily="serif" gutterBottom>
            Password
            <br />
            Recovery
          </Typography>

          <Typography variant="subtitle1" sx={{ color: 'rgba(255,255,255,0.8)', mb: 6 }}>
            Securely reset your recruiter account in 3 simple steps.
          </Typography>

          <Box sx={{ position: 'relative' }}>
            <Box
              sx={{
                position: 'absolute',
                top: 20,
                bottom: 20,
                left: 19,
                width: 2,
                bgcolor: 'rgba(255,255,255,0.2)',
                zIndex: 0,
              }}
            />

            {steps.map((stepItem, index) => (
              <Box key={index} sx={{ display: 'flex', mb: 6, position: 'relative', zIndex: 1 }}>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    border: '1px solid rgba(255,255,255,0.4)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: 'primary.main',
                    flexShrink: 0,
                    mr: 3,
                  }}
                >
                  <Typography fontWeight={600}>{index + 1}</Typography>
                </Box>

                <Box>
                  <Box
                    sx={{
                      display: 'inline-block',
                      bgcolor: 'rgba(255,255,255,0.1)',
                      px: 1.5,
                      py: 0.5,
                      borderRadius: 1,
                      mb: 1,
                    }}
                  >
                    <Typography variant="caption" fontWeight={700} letterSpacing={1}>
                      {stepItem.pill}
                    </Typography>
                  </Box>

                  <Typography
                    variant="h6"
                    fontWeight={700}
                    gutterBottom
                    sx={{ fontSize: '1.1rem' }}
                  >
                    {stepItem.title}
                  </Typography>

                  <Typography
                    variant="body2"
                    sx={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.6 }}
                  >
                    {stepItem.desc}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>

        <Box
          sx={{
            width: { xs: '100%', md: '50%' },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            p: { xs: 4, md: 8 },
            bgcolor: 'white',
          }}
        >
          <Box
            sx={{
              maxWidth: 450,
              width: '100%',
              mt: { xs: -4, md: -8 },
            }}
          >
            <Typography variant="h3" fontWeight={700} fontFamily="serif" gutterBottom>
              Forgot Password
            </Typography>

            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
              Reset your password using email OTP
            </Typography>

            {success && <Alert severity="success" sx={{ mb: 3 }}>{success}</Alert>}
            {generalError && <Alert severity="error" sx={{ mb: 3 }}>{generalError}</Alert>}

            {step === 0 && (
              <>
                <Typography variant="body2" fontWeight={600} gutterBottom>
                  Work Email Address
                </Typography>
                <TextField
                  fullWidth
                  placeholder="recruiter@company.com"
                  variant="outlined"
                  value={form.email}
                  onChange={handleChange('email')}
                  error={!!errors.email}
                  helperText={errors.email}
                  sx={{ mb: 4, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                />

                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  onClick={sendOtp}
                  disabled={otpLoading}
                  sx={{
                    py: 1.8,
                    borderRadius: 10,
                    fontWeight: 600,
                    bgcolor: 'primary.main',
                    textTransform: 'none',
                    fontSize: '1rem',
                    '&:hover': { bgcolor: '#5a0000' },
                  }}
                >
                  {otpLoading ? <CircularProgress size={24} color="inherit" /> : 'Send OTP'}
                </Button>
              </>
            )}

            {step === 1 && (
              <>
                <Typography variant="body2" fontWeight={600} gutterBottom>
                  Enter OTP
                </Typography>
                <TextField
                  fullWidth
                  placeholder="Enter the OTP sent to your email"
                  variant="outlined"
                  value={form.otp}
                  onChange={handleChange('otp')}
                  error={!!errors.otp}
                  helperText={errors.otp}
                  sx={{ mb: 4, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                />

                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  onClick={verifyOtp}
                  disabled={verifyLoading}
                  sx={{
                    py: 1.8,
                    borderRadius: 10,
                    fontWeight: 600,
                    bgcolor: 'primary.main',
                    textTransform: 'none',
                    fontSize: '1rem',
                    '&:hover': { bgcolor: '#5a0000' },
                  }}
                >
                  {verifyLoading ? <CircularProgress size={24} color="inherit" /> : 'Verify OTP'}
                </Button>
              </>
            )}

            {step === 2 && (
              <>
                <Typography variant="body2" fontWeight={600} gutterBottom>
                  New Password
                </Typography>
                <TextField
                  fullWidth
                  type="password"
                  placeholder="Enter new password"
                  variant="outlined"
                  value={form.password}
                  onChange={handleChange('password')}
                  error={!!errors.password}
                  helperText={errors.password}
                  sx={{ mb: 0.5, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                />
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 3, ml: 1 }}>
                  * Must be at least 8 characters and include both letters and digits
                </Typography>

                <Typography variant="body2" fontWeight={600} gutterBottom>
                  Confirm Password
                </Typography>
                <TextField
                  fullWidth
                  type="password"
                  placeholder="Confirm new password"
                  variant="outlined"
                  value={form.password_confirmation}
                  onChange={handleChange('password_confirmation')}
                  error={!!errors.password_confirmation}
                  helperText={errors.password_confirmation}
                  sx={{ mb: 4, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                />

                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  onClick={resetPassword}
                  disabled={resetLoading}
                  sx={{
                    py: 1.8,
                    borderRadius: 10,
                    fontWeight: 600,
                    bgcolor: 'primary.main',
                    textTransform: 'none',
                    fontSize: '1rem',
                    '&:hover': { bgcolor: '#5a0000' },
                  }}
                >
                  {resetLoading ? <CircularProgress size={24} color="inherit" /> : 'Reset Password'}
                </Button>
              </>
            )}

            <Button
              fullWidth
              component={Link}
              href="/login"
              variant="outlined"
              size="large"
              sx={{
                mt: 2,
                py: 1.8,
                borderRadius: 10,
                fontWeight: 600,
                color: 'text.primary',
                borderColor: '#e0e0e0',
                textTransform: 'none',
                fontSize: '1rem',
                '&:hover': { bgcolor: '#f9f9f9', borderColor: '#ccc' },
              }}
            >
              ← Back to Login
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
