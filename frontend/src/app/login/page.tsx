'use client';

import { useState } from 'react';
import { Alert, Box, Button, CircularProgress, Container, InputAdornment, IconButton, Paper, TextField, Typography } from '@mui/material';
import { ArrowBack, Visibility, VisibilityOff } from '@mui/icons-material';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';

type LoginFormState = {
  email: string;
  password: string;
};

const initialForm: LoginFormState = {
  email: '',
  password: '',
};

export default function LoginPage() {
  const router = useRouter();

  const [form, setForm] = useState<LoginFormState>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange =
    (field: keyof LoginFormState) =>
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

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!form.email.trim()) {
      newErrors.email = 'Email is required';
    }

    if (!form.password.trim()) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    setGeneralError('');
    setSuccess('');

    if (!validateForm()) return;

    try {
      setLoading(true);

      const response = await api.post('/auth/login', {
        email: form.email,
        password: form.password,
      });

      setSuccess(response.data.message || 'Login successful');

      // Save user + company context to localStorage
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
        setGeneralError(error.response?.data?.message || 'Login failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f3f5fa', py: 6, display: 'flex', alignItems: 'center' }}>
      <Container maxWidth="sm">
        <Box sx={{ mb: 2 }}>
          <Button component={Link} href="/" startIcon={<ArrowBack />} sx={{ textTransform: 'none', fontWeight: 600 }}>
            Back to Home
          </Button>
        </Box>
        <Paper elevation={4} sx={{ p: 4, borderRadius: 3 }}>
          <Typography variant="h4" align="center" fontWeight={700} gutterBottom>
            Recruiter Login
          </Typography>

          <Typography variant="body1" align="center" color="text.secondary" sx={{ mb: 3 }}>
            Sign in to access your recruiter dashboard
          </Typography>

          {success && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {success}
            </Alert>
          )}

          {generalError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {generalError}
            </Alert>
          )}

          <TextField
            fullWidth
            label="Email Address"
            margin="normal"
            value={form.email}
            onChange={handleChange('email')}
            error={!!errors.email}
            helperText={errors.email}
          />

          <TextField
            fullWidth
            label="Password"
            margin="normal"
            type={showPassword ? 'text' : 'password'}
            value={form.password}
            onChange={handleChange('password')}
            error={!!errors.password}
            helperText={errors.password}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPassword((prev) => !prev)} edge="end">
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1, mb: 2 }}>
            <Link href="/forgot-password" style={{ textDecoration: 'none', color: '#1976d2', fontSize: '14px' }}>
              Forgot Password?
            </Link>
          </Box>

          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={handleLogin}
            disabled={loading}
            sx={{ mt: 1, py: 1.4, borderRadius: 2, fontWeight: 600 }}
          >
            {loading ? <CircularProgress size={24} color="inherit" /> : 'Login'}
          </Button>

          <Box sx={{ textAlign: 'center', mt: 3 }}>
            <Typography variant="body2" color="text.secondary">
              Don&apos;t have an account?{' '}
              <Link href="/register" style={{ color: '#1976d2', textDecoration: 'none', fontWeight: 600 }}>
                Register
              </Link>
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}