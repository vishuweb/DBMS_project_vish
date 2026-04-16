'use client';

import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState('');
  const [generalError, setGeneralError] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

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

    if (!form.password.trim()) newErrors.password = 'Password is required';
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

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f3f5fa', py: 6, display: 'flex', alignItems: 'center' }}>
      <Container maxWidth="sm">
        <Paper elevation={4} sx={{ p: 4 }}>
          <Typography variant="h4" align="center" fontWeight={700} gutterBottom>
            Forgot Password
          </Typography>

          <Typography variant="body1" align="center" color="text.secondary" sx={{ mb: 3 }}>
            Reset your password using email OTP
          </Typography>

          {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
          {generalError && <Alert severity="error" sx={{ mb: 2 }}>{generalError}</Alert>}

          {step === 0 && (
            <>
              <TextField
                fullWidth
                label="Email Address"
                margin="normal"
                value={form.email}
                onChange={handleChange('email')}
                error={!!errors.email}
                helperText={errors.email}
              />

              <Button
                fullWidth
                variant="contained"
                onClick={sendOtp}
                disabled={otpLoading}
                sx={{ mt: 2 }}
              >
                {otpLoading ? <CircularProgress size={24} color="inherit" /> : 'Send OTP'}
              </Button>
            </>
          )}

          {step === 1 && (
            <>
              <TextField
                fullWidth
                label="Enter OTP"
                margin="normal"
                value={form.otp}
                onChange={handleChange('otp')}
                error={!!errors.otp}
                helperText={errors.otp}
              />

              <Button
                fullWidth
                variant="contained"
                onClick={verifyOtp}
                disabled={verifyLoading}
                sx={{ mt: 2 }}
              >
                {verifyLoading ? <CircularProgress size={24} color="inherit" /> : 'Verify OTP'}
              </Button>
            </>
          )}

          {step === 2 && (
            <>
              <TextField
                fullWidth
                type="password"
                label="New Password"
                margin="normal"
                value={form.password}
                onChange={handleChange('password')}
                error={!!errors.password}
                helperText={errors.password}
              />

              <TextField
                fullWidth
                type="password"
                label="Confirm Password"
                margin="normal"
                value={form.password_confirmation}
                onChange={handleChange('password_confirmation')}
                error={!!errors.password_confirmation}
                helperText={errors.password_confirmation}
              />

              <Button
                fullWidth
                variant="contained"
                onClick={resetPassword}
                disabled={resetLoading}
                sx={{ mt: 2 }}
              >
                {resetLoading ? <CircularProgress size={24} color="inherit" /> : 'Reset Password'}
              </Button>
            </>
          )}

          <Box sx={{ textAlign: 'center', mt: 3 }}>
            <Typography variant="body2" color="text.secondary">
              <Link href="/login" style={{ color: '#1976d2', textDecoration: 'none', fontWeight: 600 }}>
                Back to Login
              </Link>
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}