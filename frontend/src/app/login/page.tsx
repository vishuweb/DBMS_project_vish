'use client';

import { useState } from 'react';
import { 
  Alert, 
  Box, 
  Button, 
  CircularProgress, 
  InputAdornment, 
  IconButton, 
  TextField, 
  Typography, 
  Avatar
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import InstagramIcon from '@mui/icons-material/Instagram';
// Replace this API import with your actual implementation
import api from '@/lib/api'; 

const ismRed = '#7d0000'; // Theme color from the image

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
      newErrors.email = 'Email Address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = 'Please enter a valid email address';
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
        setGeneralError(error.response?.data?.message || 'Login failed. Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    {
      pill: 'INVITATION',
      title: 'Invitation & Expression of Interest',
      desc: 'CDC sends invitations with relevant information. You may also directly reach out at placement@admin.iitism.ac.in to initiate recruitment.',
    },
    {
      pill: 'REGISTRATION',
      title: 'Company Registration & JNF/INF Submission',
      desc: 'Register on the portal and fill out the Job Notification Form (JNF) or Internship Notification Form (INF). Upon verification, you receive login credentials. A Pre-Placement Talk can be requested with a preferred date.',
    },
    {
      pill: 'SELECTION',
      title: 'Shortlisting, Interviews & Offers',
      desc: 'Once the JNF/INF is frozen and visible to students, eligible candidates apply. Companies shortlist via CVs, Test, or GD. CDC allots interview dates considering student preference, profile, compensation, and campus history.',
    }
  ];

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Header Bar */}
      <Box 
        sx={{ 
          bgcolor: ismRed, 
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
              color: ismRed, 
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
        
        {/* Left Side - Information Pane (Forces 50% width on Desktop) */}
        <Box 
          sx={{ 
            width: { xs: '100%', md: '50%' }, 
            bgcolor: ismRed, 
            color: 'white', 
            p: { xs: 4, md: 8, lg: 12 },
            display: { xs: 'none', md: 'block' } // Hides on mobile
          }}
        >
          <Typography variant="h3" fontWeight={700} fontFamily="serif" gutterBottom>
            Our Recruitment<br />Process
          </Typography>
          <Typography variant="subtitle1" sx={{ color: 'rgba(255,255,255,0.8)', mb: 6 }}>
            A streamlined 3-stage journey to campus excellence.
          </Typography>

          <Box sx={{ position: 'relative' }}>
            {/* Vertical Connecting Line */}
            <Box 
              sx={{ 
                position: 'absolute', 
                top: 20, 
                bottom: 20, 
                left: 19, 
                width: 2, 
                bgcolor: 'rgba(255,255,255,0.2)',
                zIndex: 0
              }} 
            />

            {steps.map((step, index) => (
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
                    bgcolor: ismRed,
                    flexShrink: 0,
                    mr: 3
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
                      mb: 1
                    }}
                  >
                    <Typography variant="caption" fontWeight={700} letterSpacing={1}>
                      {step.pill}
                    </Typography>
                  </Box>
                  <Typography variant="h6" fontWeight={700} gutterBottom sx={{ fontSize: '1.1rem' }}>
                    {step.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.6 }}>
                    {step.desc}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>

        {/* Right Side - Login Form (Forces 50% width on Desktop) */}
        <Box 
          sx={{ 
            width: { xs: '100%', md: '50%' },
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            p: { xs: 4, md: 8 },
            bgcolor: 'white'
          }}
        >
          <Box sx={{ maxWidth: 450, width: '100%' }}>
            
           

            <Typography variant="h3" fontWeight={700} fontFamily="serif" gutterBottom>
              Recruiter Login
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
              Access the CDC — IIT (ISM) Dhanbad portal
            </Typography>

            {success && <Alert severity="success" sx={{ mb: 3 }}>{success}</Alert>}
            {generalError && <Alert severity="error" sx={{ mb: 3 }}>{generalError}</Alert>}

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
              sx={{ mb: 3, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />

            <Typography variant="body2" fontWeight={600} gutterBottom>
              Password
            </Typography>
            <TextField
              fullWidth
              placeholder="••••••••"
              variant="outlined"
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={handleChange('password')}
              error={!!errors.password}
              helperText={errors.password}
              sx={{ mb: 1, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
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

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 4 }}>
              <Link href="/forgot-password" style={{ textDecoration: 'none', color: '#1976d2', fontSize: '14px', fontWeight: 500 }}>
                Forgot Password?
              </Link>
            </Box>

            <Button
              fullWidth
              variant="contained"
              size="large"
              onClick={handleLogin}
              disabled={loading}
              sx={{ 
                py: 1.8, 
                borderRadius: 10, 
                fontWeight: 600, 
                bgcolor: ismRed,
                textTransform: 'none',
                fontSize: '1rem',
                '&:hover': { bgcolor: '#5a0000' }
              }}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Login'}
            </Button>

            <Button
              fullWidth
              component={Link}
              href="/"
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
                '&:hover': { bgcolor: '#f9f9f9', borderColor: '#ccc' }
              }}
            >
              ← Back to Home
            </Button>

            <Box sx={{ textAlign: 'center', mt: 4 }}>
              <Typography variant="body2" color="text.secondary">
                Don&apos;t have an account?{' '}
                <Link href="/register" style={{ color: ismRed, textDecoration: 'none', fontWeight: 600 }}>
                  Register
                </Link>
              </Typography>
            </Box>

          </Box>
        </Box>

      </Box>
    </Box>
  );
}