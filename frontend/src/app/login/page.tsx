'use client';

import { useState, useEffect } from 'react';
import { 
  Alert, 
  Box, 
  Button, 
  CircularProgress, 
  InputAdornment, 
  IconButton, 
  TextField, 
  Typography, 
  Avatar,
  Stack,
  Link as MuiLink,
  Paper,
  Container,
  Grid
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { useRouter } from 'next/navigation';
import NextLink from 'next/link';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import InstagramIcon from '@mui/icons-material/Instagram';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useAuth } from '@/lib/auth';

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
  const { user, loading: authLoading, login } = useAuth();

  const [form, setForm] = useState<LoginFormState>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (!authLoading && user) {
      router.replace(user.role === 'admin' ? '/dashboard/admin' : '/dashboard');
    }
  }, [authLoading, user, router]);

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

      // Try recruiter portal first; if the backend says this is an admin account, retry as admin
      let response: Awaited<ReturnType<typeof login>>;
      try {
        response = await login(form.email, form.password, 'recruiter');
      } catch (portalErr: any) {
        if (portalErr.response?.status === 403) {
          // Admin account — retry with admin portal
          response = await login(form.email, form.password, 'admin');
        } else {
          throw portalErr;
        }
      }

      setSuccess('Login successful');

      router.push(response.role === 'admin' ? '/dashboard/admin' : '/dashboard');
    } catch (error: any) {
      const data = error.response?.data;
      const pickMessage = (): string => {
        if (!data) return '';
        if (typeof data === 'string') return data;
        if (typeof data.message === 'string') return data.message;
        if (typeof data.error === 'string') return data.error;
        if (data.errors && typeof data.errors === 'object') {
          const first = Object.values(data.errors).flat()[0];
          if (typeof first === 'string') return first;
        }
        return '';
      };

      if (data?.errors && typeof data.errors === 'object') {
        const backendErrors = data.errors as Record<string, string[]>;
        const flatErrors: Record<string, string> = {};
        Object.keys(backendErrors).forEach((key) => {
          flatErrors[key] = backendErrors[key][0];
        });
        setErrors(flatErrors);
      } else if (!error.response) {
        const base = process.env.NEXT_PUBLIC_API_URL || '(not set)';
        setGeneralError(
          `Cannot reach the API (${base}). Start the backend with: cd backend && php artisan serve — then set frontend .env.local NEXT_PUBLIC_API_URL to match the port (e.g. http://127.0.0.1:8000/api).`
        );
      } else {
        setGeneralError(pickMessage() || 'Login failed. Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    {
      pill: 'INVITATION',
      title: 'Invitation & Expression of Interest',
      desc: 'CDC sends invitations with relevant information. Direct reach out allowed.',
    },
    {
      pill: 'REGISTRATION',
      title: 'Company Registration & JNF/INF',
      desc: 'Register and fill forms. Pre-Placement Talk can be requested.',
    },
    {
      pill: 'SELECTION',
      title: 'Shortlisting, Interviews & Offers',
      desc: 'Eligible candidates apply. CDC allots dates based on preferences.',
    }
  ];

  return (
    <Box sx={{ 
      minHeight: '100vh', // Ensure full viewport height is covered by background
      display: 'flex', 
      flexDirection: 'column', 
      bgcolor: 'background.default',
      // Allow natural page scrolling
    }}>
      
      {/* Header Bar */}
      <Box 
        component="header"
        sx={{ 
          bgcolor: 'primary.main', 
          color: 'primary.contrastText', 
          px: { xs: 2, md: 4 }, // Balanced horizontal padding
          py: 1.5, // Balanced vertical padding
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          borderBottom: '1px solid rgba(255,255,255,0.1)'
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Avatar src="/images/cenetaryLogo.png" alt="IIT ISM Logo" sx={{ width: 44, height: 44, bgcolor: 'white' }} />
          <Box>
            <Typography variant="subtitle1" fontWeight={700} sx={{ lineHeight: 1.2, fontSize: '1rem' }}>
              Career Development Centre
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.85rem' }}>
              IIT (ISM) Dhanbad
            </Typography>
          </Box>
        </Stack>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <IconButton sx={{ color: 'inherit', border: '1px solid rgba(255,255,255,0.3)' }} size="small">
            <LinkedInIcon fontSize="small" />
          </IconButton>
          <IconButton sx={{ color: 'inherit', border: '1px solid rgba(255,255,255,0.3)' }} size="small">
            <InstagramIcon fontSize="small" />
          </IconButton>
          <Button 
            variant="contained" 
            color="inherit"
            sx={{ 
              color: 'primary.main', 
              borderRadius: 3,
              textTransform: 'none',
              fontWeight: 600,
              px: 2.5,
              py: 0.75,
              fontSize: '0.9rem'
            }}
          >
            Contact Us
          </Button>
        </Stack>
      </Box>

      {/* Main Content Area - STRICT FLEXBOX, Allow page growth */}
      <Box component="main" sx={{ 
        flexGrow: 1, // Distribute available height to main content
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        p: { xs: 2, md: 4 }, // Responsive padding around centered card
        // Height not forced, allows page to grow
      }}>
        
        {/* Centered container card */}
        <Paper 
          elevation={6} 
          sx={{ 
            display: 'flex', 
            width: '100%', 
            maxWidth: { md: 1000 }, 
            m: 'auto', // Centered margin
            borderRadius: 4, 
            overflow: 'hidden', 
            flexDirection: { xs: 'column', md: 'row' },
            // Default to natural height based on content, no minHeight/maxHeight restrictions
          }}
        >
          
          {/* Left Side - Information Pane (Forces ~40% width on Desktop) */}
          <Box 
            sx={{ 
              width: { xs: '100%', md: '40%' }, 
              bgcolor: 'primary.main', 
              color: 'primary.contrastText', 
              p: { xs: 3, md: 5 }, // Greatly reduced padding
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center', // Centered vertically within flexible space
              position: 'relative',
              overflow: 'hidden', // Prevent forcing height outwards irregularly
            }}
          >
            {/* Header + description with slightly reduced vertical spacing */}
            <Box sx={{ mb: { xs: 3, md: 4 } }}>
              <Typography variant="h3" fontWeight={700} fontFamily="serif" gutterBottom sx={{ textTransform: 'uppercase', letterSpacing: 1, fontSize: { xs: '1.8rem', md: '2.5rem' } }}>
                Recruitment<br />Process
              </Typography>
              <Typography variant="subtitle1" sx={{ color: 'rgba(255,255,255,0.8)', mb: { xs: 3, md: 4 }, fontWeight: 400, fontSize: '0.95rem' }}>
                A streamlined journey to campus excellence.
              </Typography>
            </Box>

            {/* Steps spacing and structure: Stack elements vertically using spacing(2) */}
            <Stack spacing={3}>
              {steps.map((step, index) => (
                <Grid container key={index} spacing={2} alignItems="flex-start" sx={{ position: 'relative' }}>
                  {/* Vertical Line - Position adjusted for tighter steps, only on md+ */}
                  {index < steps.length - 1 && (
                    <Box 
                      sx={{ 
                        position: 'absolute', 
                        top: '32px', 
                        bottom: '-12px', 
                        left: '19px', 
                        width: '2px', 
                        bgcolor: 'rgba(255,255,255,0.2)',
                        zIndex: 0,
                        display: { xs: 'none', md: 'block' } 
                      }} 
                    />
                  )}

                  {/* Circle Column - Positioned relatively to allow correct line positioning */}
                  <Grid size="auto" sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 1, position: 'relative', mt: 0.5 }}>
                    <Box 
                      sx={{ 
                        width: 36, 
                        height: 36, 
                        borderRadius: '50%', 
                        border: '1px solid rgba(255,255,255,0.4)', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        bgcolor: 'primary.main',
                        flexShrink: 0,
                      }}
                    >
                      <Typography fontWeight={600} variant="body1" sx={{ fontSize: '0.9rem' }}>{index + 1}</Typography>
                    </Box>
                  </Grid>

                  {/* Content Column - Positioned relatively to handle internal element positioning */}
                  <Grid size="grow" sx={{ position: 'relative', zIndex: 1 }}>
                    <Box 
                      sx={{ 
                        display: 'inline-block',
                        bgcolor: 'rgba(255,255,255,0.1)', 
                        px: 1.25, 
                        py: 0.5, 
                        borderRadius: 1, 
                        mb: 0.75
                      }}
                    >
                      <Typography variant="caption" fontWeight={700} letterSpacing={1} sx={{ fontSize: '0.75rem' }}>
                        {step.pill}
                      </Typography>
                    </Box>
                    <Typography variant="h6" fontWeight={700} sx={{ fontSize: '1rem', color: 'white', mb: 0.5 }}>
                      {step.title}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.4, fontSize: '0.85rem' }}>
                      {step.desc}
                    </Typography>
                  </Grid>
                </Grid>
              ))}
            </Stack>
          </Box>

          {/* Right Side - Login Form (Forces ~60% width on Desktop) */}
          <Box 
            sx={{ 
              width: { xs: '100%', md: '60%' },
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              p: { xs: 3, md: 5 }, // Greatly reduced padding
              bgcolor: 'white' // Light background for form side
            }}
          >
            <Container maxWidth="sm" sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', p: 0 }}>
              
              {/* Form header groups reduced vertical space */}
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: { xs: 3, md: 4 }, textAlign: 'center' }}>
                <Avatar src="/images/cenetaryLogo.png" alt="IIT ISM Logo" sx={{ width: 56, height: 56, bgcolor: 'primary.main', color: 'primary.contrastText', mb: 1.5, fontSize: '1.4rem', fontWeight: 700 }}>A</Avatar>
                <Typography variant="h4" component="h1" fontWeight={700} fontFamily="serif" sx={{ mb: 0.5, fontSize: { xs: '2rem', md: '2.5rem' } }}>
                  Recruiter Login
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1rem' }}>
                  Access the CDC — IIT (ISM) Dhanbad portal
                </Typography>
              </Box>

              {/* Stack form elements with responsive vertical gap using theme spacing(3) */}
              <Stack spacing={3} sx={{ width: '100%' }}>
                {success && <Alert severity="success" sx={{ py: 1, px: 2, fontSize: '0.9rem' }}>{success}</Alert>}
                {generalError && <Alert severity="error" sx={{ py: 1, px: 2, fontSize: '0.9rem' }}>{generalError}</Alert>}

                {/* Vertical space management: Consistent stack spacing(1) within input element */}
                <Stack spacing={1}>
                  <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.9rem' }}>
                    Work Email Address
                  </Typography>
                  <TextField
                    fullWidth
                    placeholder="recruiter@company.com"
                    variant="outlined"
                    size="medium" // Standard sized inputs for accessibility and standard look
                    value={form.email}
                    onChange={handleChange('email')}
                    error={!!errors.email}
                    helperText={errors.email}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                    FormHelperTextProps={{ sx: { fontSize: '0.8rem' } }}
                  />
                </Stack>

                <Stack spacing={1}>
                  <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.9rem' }}>
                    Password
                  </Typography>
                  <TextField
                    fullWidth
                    placeholder="••••••••"
                    variant="outlined"
                    size="medium" // Standard sized inputs
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={handleChange('password')}
                    error={!!errors.password}
                    helperText={errors.password}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                    FormHelperTextProps={{ sx: { fontSize: '0.8rem' } }}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setShowPassword((prev) => !prev)} edge="end" size="small">
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Stack>

                {/* Vertical space rebalanced: Align element to right */}
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: -1.5 }}>
                  <MuiLink 
                    component={NextLink} 
                    href="/forgot-password" 
                    sx={{ 
                      color: 'primary.main', 
                      fontSize: '14px', 
                      fontWeight: 600, 
                      textDecoration: 'none',
                      '&:hover': { textDecoration: 'underline' } 
                    }}
                  >
                    Forgot Password?
                  </MuiLink>
                </Box>

                {/* Buttons styled full width and rounded corners with slightly balanced padding */}
                <Button
                  fullWidth
                  variant="contained"
                  size="medium" // Standard sized button
                  onClick={handleLogin}
                  disabled={loading}
                  sx={{ 
                    py: 1.5, 
                    borderRadius: 10, 
                    fontWeight: 600, 
                    bgcolor: 'primary.main',
                    textTransform: 'none',
                    fontSize: '1rem',
                  }}
                >
                  {loading ? <CircularProgress size={24} color="inherit" /> : 'Login'}
                </Button>

                <Button
                  fullWidth
                  component={NextLink}
                  href="/"
                  variant="outlined"
                  size="medium" // Standard sized button start icon automatically smaller
                  startIcon={<ArrowBackIcon />} 
                  sx={{ 
                    py: 1.5, 
                    borderRadius: 10, 
                    fontWeight: 600, 
                    color: 'text.primary',
                    borderColor: 'divider',
                    textTransform: 'none',
                    fontSize: '1rem',
                  }}
                >
                  Back to Home
                </Button>

                {/* Register link box centered horizontally */}
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.9rem' }}>
                    Don&apos;t have an account?{' '}
                    <MuiLink 
                      component={NextLink} 
                      href="/register" 
                      sx={{ 
                        color: 'primary.main', 
                        textDecoration: 'none', 
                        fontWeight: 600,
                        fontSize: '0.9rem',
                        '&:hover': { textDecoration: 'underline' }
                      }}
                    >
                      Register
                    </MuiLink>
                  </Typography>
                </Box>
              </Stack>

            </Container>
          </Box>

        </Paper>
      </Box>
    </Box>
  );
}