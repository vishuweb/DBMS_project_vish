'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
  AppBar,
  Box,
  Button,
  Container,
  Stack,
  Toolbar,
  Typography,
  TextField,
  IconButton,
  InputAdornment,
  Card,
  Grid,
  Divider,
  CardActionArea,
  CardContent,
} from '@mui/material';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import InstagramIcon from '@mui/icons-material/Instagram';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LoginRoundedIcon from '@mui/icons-material/LoginRounded';
import AppRegistrationRoundedIcon from '@mui/icons-material/AppRegistrationRounded';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import api from '@/lib/api';

// Removed hardcoded constants in favor of standard MUI theme variables


export default function HomePage() {
  const [view, setView] = useState<'landing' | 'portal-select' | 'recruiter-login' | 'admin-login'>('landing');
  const recruiterImages = Array.from({ length: 16 }, (_, i) => `/companyLogos/i${i + 1}.jpeg`);
  const router = useRouter();

  // ── Admin Login State ─────────────────────────────────────────────────────
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminShowPw, setAdminShowPw] = useState(false);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState('');

  const handleAdminLogin = async () => {
    setAdminError('');
    if (!adminEmail.trim() || !adminPassword.trim()) {
      setAdminError('Please enter your email and password.');
      return;
    }
    setAdminLoading(true);
    try {
      const res = await api.post('/auth/login', {
        email: adminEmail,
        password: adminPassword,
        portal: 'admin',
      });
      const user = res.data.user;
      if (!user || user.role !== 'admin') {
        setAdminError('Access denied. This portal is for administrators only.');
        setAdminLoading(false);
        return;
      }
      const token = res.data.token as string | undefined;
      localStorage.setItem('user', JSON.stringify({ ...user, ...(token ? { token } : {}) }));
      // Set the auth-indicator cookie so Edge middleware won't redirect to /login
      document.cookie = `auth_indicator=1; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax`;
      router.push('/dashboard/admin');
    } catch (err: any) {
      if (!err.response) {
        setAdminError(
          `Cannot reach the API. Start the backend (cd backend && php artisan serve) and set NEXT_PUBLIC_API_URL in frontend/.env.local to match (e.g. http://127.0.0.1:8000/api).`
        );
      } else {
        setAdminError(err.response?.data?.message || 'Invalid credentials. Please try again.');
      }
      setAdminLoading(false);
    }
  };
  return (
    <Box sx={{ bgcolor: '#ffffff', minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>

      {/* Global CSS for the infinite marquee scroll */}
      <style dangerouslySetInnerHTML={{
        __html: `
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .marquee-container {
          display: flex;
          width: 200%;
          animation: scroll 40s linear infinite;
        }
        .marquee-container:hover {
          animation-play-state: paused;
        }
      `}} />


      {/* Top Navbar */}
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: 'primary.main',
          zIndex: 50,
          borderBottom: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        <Container maxWidth="xl">
          <Toolbar sx={{ minHeight: '70px !important', px: { xs: 1, md: 2 }, justifyContent: 'space-between' }}>
            <Stack direction="row" spacing={2} alignItems="center">
              {/* Fixed Logo visibility */}
              <Box sx={{ width: 45, height: 45, position: 'relative', bgcolor: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                <Image src="/images/iitism-logo.png" alt="Logo" width={35} height={35} style={{ objectFit: 'contain' }} />
              </Box>
              <Box>
                <Typography sx={{ fontSize: '1rem', fontWeight: 700, color: '#ffffff', lineHeight: 1.2 }}>
                  Career Development Centre
                </Typography>
                <Typography sx={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.8)' }}>
                  IIT (ISM) Dhanbad
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" spacing={1.5} alignItems="center">
              {/* <IconButton sx={{ color: '#fff', border: '1px solid rgba(255,255,255,0.3)', width: 36, height: 36 }}>
                <LinkedInIcon fontSize="small" />
              </IconButton>
              <IconButton sx={{ color: '#fff', border: '1px solid rgba(255,255,255,0.3)', width: 36, height: 36 }}>
                <InstagramIcon fontSize="small" />
              </IconButton> */}
              <Button
                variant="contained"
                component={Link}
                href="/contact"
                sx={{
                  bgcolor: 'transparent',
                  color: '#ffffff',
                  border: '1px solid rgba(255,255,255,0.5)',
                  borderRadius: '24px',
                  px: 3,
                  py: 0.8,
                  textTransform: 'none',
                  fontWeight: 600,
                  '&:hover': {
                    bgcolor: 'rgba(255,255,255,0.1)'
                  },
                }}
              >
                Contact Us
              </Button>
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Main Content Area with Framer Motion Transitions */}
      <Box sx={{ flexGrow: 1, position: 'relative', display: 'flex' }}>
        <AnimatePresence mode="wait">

          {/* VIEW 1: LANDING PAGE */}
          {view === 'landing' && (
            <motion.div
              key="landing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              style={{ width: '100%', display: 'flex', flexDirection: 'column' }}
            >
              {/* Hero Section */}
              <Box sx={{ position: 'relative', height: 'calc(100vh - 70px)', display: 'flex', flexDirection: 'column' }}>


                <Box sx={{ position: 'absolute', inset: 0, zIndex: 0 }}>
                  <Image
                    src="/images/campus.jpeg"
                    alt="Campus background"
                    fill
                    style={{ objectFit: 'cover' }}
                  />
                  <Box
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(to bottom, rgba(0,0,0,0.3), rgba(0,0,0,0.7))',
                    }}
                  />
                </Box>


                <Container
                  maxWidth="lg"
                  sx={{ position: 'relative', zIndex: 1, flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}
                >
                  <Box sx={{ border: `1px solid ${'#E5B869'}`, borderRadius: '24px', px: 2, py: 0.5, mb: 3, backdropFilter: 'blur(4px)', bgcolor: 'rgba(0,0,0,0.3)' }}>
                    <Typography sx={{ color: 'secondary.main', fontSize: '0.75rem', letterSpacing: '0.1em', fontWeight: 600 }}>
                      ● ESTABLISHED 1926 · IIT (ISM) DHANBAD
                    </Typography>
                  </Box>

                  <Typography
                    sx={{
                      fontFamily: 'h1.fontFamily',
                      fontSize: { xs: '3rem', md: '5rem' },
                      color: '#ffffff',
                      lineHeight: 1.1,
                      mb: 2,
                    }}
                  >
                    Legacy that <Box component="span" sx={{ color: 'secondary.main', fontStyle: 'italic' }}>inspires</Box> <br /> the future.
                  </Typography>

                  <Typography sx={{ color: '#e2e8f0', fontSize: '1.1rem', mb: 5, maxWidth: '600px' }}>
                    Connecting India's finest engineering talent with the world's leading organisations.
                  </Typography>

                  <Button
                    onClick={() => setView('portal-select')}
                    variant="contained"
                    endIcon={<ArrowForwardIcon />}
                    sx={{
                      bgcolor: 'transparent',
                      color: '#ffffff',
                      border: '2px solid #ffffff',
                      borderRadius: '30px',
                      px: 4,
                      py: 1.5,
                      fontSize: '1rem',
                      fontWeight: 700,
                      textTransform: 'none',
                      backdropFilter: 'blur(4px)',
                      '&:hover': {
                        bgcolor: 'rgba(255,255,255,0.12)',
                        borderColor: '#ffffff'
                      },
                    }}
                  >
                    Login to Portal
                  </Button>
                </Container>
              </Box>


              {/* WHO WE ARE SECTION */}
              <Box sx={{ bgcolor: '#ffffff', py: 10 }}>
                <Container maxWidth="lg">
                  <Grid container justifyContent="center">
                    <Grid size={{ xs: 12, md: 10, lg: 8 }}>
                      <Typography sx={{ color: 'primary.main', fontWeight: 700, letterSpacing: '0.1em', fontSize: '0.85rem', mb: 1 }}>
                        WHO WE ARE
                      </Typography>

                      <Typography sx={{ fontFamily: 'h1.fontFamily', fontSize: { xs: '2.5rem', md: '3.5rem' }, color: '#111', lineHeight: 1.1, mb: 3 }}>
                        Bridging brilliance<br />with opportunity
                      </Typography>

                      <Box sx={{ width: 40, height: 3, bgcolor: 'primary.main', mb: 4 }} />

                      <Typography sx={{ color: '#555', fontSize: '1.05rem', lineHeight: 1.8, mb: 3 }}>
                        The Career Development Centre (CDC) at IIT (ISM) Dhanbad is a facilitating body conducting
                        training and placement activities for the brightest young minds of the country.
                      </Typography>

                      <Typography sx={{ color: '#555', fontSize: '1.05rem', lineHeight: 1.8, mb: 3 }}>
                        IIT (ISM) Dhanbad believes in creating professionals with a sense of integrity, awareness &
                        excellence. We are committed to bridging the gap between these students and the world
                        outside their campus, helping them pursue their dreams.
                      </Typography>

                      <Typography sx={{ color: '#555', fontSize: '1.05rem', lineHeight: 1.8 }}>
                        Apart from providing job and internship opportunities, CDC also offers guidance to students
                        that helps them shape their career through various workshops and industrial tours.
                      </Typography>
                    </Grid>
                  </Grid>
                </Container>
              </Box>

              {/* PROMINENT RECRUITERS SECTION */}
              <Box sx={{ bgcolor: '#ffffff', py: 10, overflow: 'hidden' }}>
                <Container maxWidth="lg">
                  <Stack direction="row" alignItems="center" spacing={3} sx={{ mb: 6 }}>
                    <Typography sx={{ fontFamily: 'h1.fontFamily', fontSize: { xs: '2rem', md: '2.5rem' }, fontWeight: 700, color: 'primary.main', whiteSpace: 'nowrap' }}>
                      Prominent Recruiters
                    </Typography>
                    <Box sx={{ flexGrow: 1, height: '1px', bgcolor: 'rgba(138, 3, 3, 0.3)' }} />
                  </Stack>
                </Container>

                {/* Infinite Marquee */}
                <Box sx={{ position: 'relative', width: '100%', overflow: 'hidden' }}>
                  <Box className="marquee-container">
                    {/* Double the array for seamless infinite scroll */}
                    {[...recruiterImages, ...recruiterImages].map((imgSrc, idx) => (
                      <Box
                        key={idx}
                        sx={{
                          width: 250,
                          height: 120, // Added a fixed height to keep all logo boxes uniform
                          flexShrink: 0,
                          mx: 2,
                          py: 2, // Adjusted padding to maximize logo space
                          px: 3,
                          bgcolor: '#F9F9F9',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: '1px solid #eee'
                        }}
                      >
                        <img
                          src={imgSrc}
                          alt={`Company Logo ${idx + 1}`}
                          loading="lazy"
                          style={{
                            maxWidth: '100%',
                            maxHeight: '100%',
                            objectFit: 'contain' // Prevents aspect ratio distortion
                          }}
                        />
                      </Box>
                    ))}
                  </Box>
                </Box>
              </Box>


            </motion.div>
          )}




          {/* VIEW 2: PORTAL SELECTION */}
          {view === 'portal-select' && (
            <motion.div
              key="portal-select"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              style={{ width: '100%', position: 'absolute', inset: 0, zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)' }}
            >
              <Typography sx={{ fontFamily: 'h1.fontFamily', color: '#fff', fontSize: '2.5rem', mb: 6 }}>
                Choose your portal
              </Typography>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} sx={{ mb: 6 }}>
                <PortalCard
                  icon={<LoginRoundedIcon sx={{ color: 'primary.main' }} />}
                  iconBg="#ffebee"
                  title="Recruiter Login"
                  desc="Access your dashboard & hiring tools"
                  onClick={() => router.push('/login')}
                />
                <PortalCard
                  icon={<AppRegistrationRoundedIcon sx={{ color: '#1976d2' }} />}
                  iconBg="#e3f2fd"
                  title="Recruiter Register"
                  desc="Onboard your company to the platform"
                  onClick={() => router.push('/register')} // Routing to same view for demo
                />
                <PortalCard
                  icon={<AdminPanelSettingsOutlinedIcon sx={{ color: '#ed6c02' }} />}
                  iconBg="#fff3e0"
                  title="Admin"
                  desc="Manage platform & users"
                  onClick={() => setView('admin-login')}
                />
                <PortalCard
                  icon={<SchoolOutlinedIcon sx={{ color: '#2e7d32' }} />}
                  iconBg="#e8f5e9"
                  title="Alumni"
                  desc="Mentorship & referrals"
                  onClick={() => router.push('/alumni')}
                />
              </Stack>

              <Button
                onClick={() => setView('landing')}
                startIcon={<ArrowBackIcon fontSize="small" />}
                sx={{ color: 'rgba(255,255,255,0.7)', textTransform: 'none', '&:hover': { color: '#fff', bgcolor: 'transparent' } }}
              >
                Back to homepage
              </Button>
            </motion.div>
          )}



          {/* VIEW 3: ADMIN LOGIN */}
          {view === 'admin-login' && (
            <motion.div
              key="admin-login"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              style={{ width: '100%', position: 'absolute', inset: 0, zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(10px)' }}
            >
              {/* Admin Login Card */}
              <Box
                sx={{
                  width: '100%',
                  maxWidth: 420,
                  mx: 'auto',
                  px: 2,
                }}
              >
                {/* Header */}
                <Box sx={{ textAlign: 'center', mb: 4 }}>
                  <Box sx={{
                    width: 64, height: 64, borderRadius: '18px',
                    background: 'linear-gradient(135deg, #7d0000, #4a0000)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    mx: 'auto', mb: 2,
                    boxShadow: '0 8px 24px rgba(125,0,0,0.4)',
                  }}>
                    <LockOutlinedIcon sx={{ color: '#F4B400', fontSize: 30 }} />
                  </Box>
                  <Typography sx={{ fontFamily: 'serif', fontSize: '2rem', fontWeight: 700, color: '#fff', lineHeight: 1.2 }}>
                    Admin Portal
                  </Typography>
                  <Typography sx={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.9rem', mt: 0.5 }}>
                    IIT (ISM) Dhanbad · CDC
                  </Typography>
                </Box>

                {/* Form Card */}
                <Box sx={{
                  bgcolor: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: '20px',
                  p: 4,
                  backdropFilter: 'blur(8px)',
                }}>
                  <Stack spacing={2.5}>
                    {adminError && (
                      <Alert
                        severity="error"
                        sx={{ borderRadius: '10px', fontSize: '0.85rem' }}
                        onClose={() => setAdminError('')}
                      >
                        {adminError}
                      </Alert>
                    )}

                    {/* Email Field */}
                    <Box>
                      <Typography sx={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.82rem', fontWeight: 600, mb: 0.8, letterSpacing: 0.3 }}>
                        ADMIN EMAIL
                      </Typography>
                      <TextField
                        fullWidth
                        placeholder="admin@iitism.ac.in"
                        value={adminEmail}
                        onChange={e => { setAdminEmail(e.target.value); setAdminError(''); }}
                        onKeyDown={e => e.key === 'Enter' && handleAdminLogin()}
                        size="medium"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: '12px',
                            bgcolor: 'rgba(255,255,255,0.08)',
                            color: '#fff',
                            '& fieldset': { borderColor: 'rgba(255,255,255,0.15)' },
                            '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
                            '&.Mui-focused fieldset': { borderColor: '#F4B400' },
                          },
                          '& input': { color: '#fff' },
                          '& input::placeholder': { color: 'rgba(255,255,255,0.35)', opacity: 1 },
                        }}
                      />
                    </Box>

                    {/* Password Field */}
                    <Box>
                      <Typography sx={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.82rem', fontWeight: 600, mb: 0.8, letterSpacing: 0.3 }}>
                        PASSWORD
                      </Typography>
                      <TextField
                        fullWidth
                        placeholder="••••••••"
                        type={adminShowPw ? 'text' : 'password'}
                        value={adminPassword}
                        onChange={e => { setAdminPassword(e.target.value); setAdminError(''); }}
                        onKeyDown={e => e.key === 'Enter' && handleAdminLogin()}
                        size="medium"
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                onClick={() => setAdminShowPw(p => !p)}
                                edge="end" size="small"
                                sx={{ color: 'rgba(255,255,255,0.5)', '&:hover': { color: '#fff' } }}
                              >
                                {adminShowPw ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: '12px',
                            bgcolor: 'rgba(255,255,255,0.08)',
                            color: '#fff',
                            '& fieldset': { borderColor: 'rgba(255,255,255,0.15)' },
                            '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
                            '&.Mui-focused fieldset': { borderColor: '#F4B400' },
                          },
                          '& input': { color: '#fff' },
                          '& input::placeholder': { color: 'rgba(255,255,255,0.35)', opacity: 1 },
                        }}
                      />
                    </Box>

                    {/* Login Button */}
                    <Button
                      fullWidth
                      variant="contained"
                      onClick={handleAdminLogin}
                      disabled={adminLoading}
                      sx={{
                        py: 1.5,
                        borderRadius: '12px',
                        fontWeight: 700,
                        fontSize: '1rem',
                        textTransform: 'none',
                        background: 'linear-gradient(90deg, #7d0000, #8A0303)',
                        boxShadow: '0 4px 20px rgba(125,0,0,0.45)',
                        '&:hover': { background: 'linear-gradient(90deg, #5a0000, #7d0000)' },
                        '&.Mui-disabled': { bgcolor: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.3)' },
                      }}
                    >
                      {adminLoading
                        ? <CircularProgress size={22} sx={{ color: 'rgba(255,255,255,0.7)' }} />
                        : 'Sign in to Admin Portal'}
                    </Button>
                  </Stack>
                </Box>

                {/* Back button */}
                <Button
                  onClick={() => { setView('portal-select'); setAdminError(''); setAdminEmail(''); setAdminPassword(''); }}
                  startIcon={<ArrowBackIcon fontSize="small" />}
                  sx={{ mt: 3, color: 'rgba(255,255,255,0.6)', textTransform: 'none', mx: 'auto', display: 'flex', '&:hover': { color: '#fff', bgcolor: 'transparent' } }}
                >
                  Back to portal selection
                </Button>
              </Box>
            </motion.div>
          )}



        </AnimatePresence>
      </Box>
    </Box>
  );
}

// --- Helper Components ---

function PortalCard({ icon, iconBg, title, desc, onClick }: { icon: React.ReactNode, iconBg: string, title: string, desc: string, onClick: () => void }) {
  return (
    <Card sx={{ width: 220, borderRadius: '16px', textTransform: 'none' }}>
      <CardActionArea onClick={onClick} sx={{ height: '100%', p: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <Box sx={{ width: 56, height: 56, borderRadius: '50%', bgcolor: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
          {icon}
        </Box>
        <Typography sx={{ fontWeight: 700, mb: 1, color: '#111' }}>{title}</Typography>
        <Typography sx={{ fontSize: '0.8rem', color: '#666', lineHeight: 1.4 }}>{desc}</Typography>
      </CardActionArea>
    </Card>
  );
}

function StepItem({ number, tag, title, desc, isLast = false }: { number: string, tag: string, title: string, desc: string, isLast?: boolean }) {
  return (
    <Stack direction="row" spacing={3} sx={{ mb: isLast ? 0 : 5, position: 'relative', zIndex: 1 }}>
      <Box sx={{ width: 40, height: 40, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, bgcolor: 'primary.main' }}>
        <Typography sx={{ fontWeight: 600 }}>{number}</Typography>
      </Box>
      <Box sx={{ pt: 1 }}>
        <Box sx={{ display: 'inline-block', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '4px', px: 1, py: 0.2, mb: 1.5, bgcolor: 'rgba(255,255,255,0.05)' }}>
          <Typography sx={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.05em', color: 'secondary.main' }}>{tag}</Typography>
        </Box>
        <Typography sx={{ fontWeight: 700, fontSize: '1.1rem', mb: 1 }}>{title}</Typography>
        <Typography sx={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.7)', lineHeight: 1.5 }}>
          {desc}
        </Typography>
      </Box>
    </Stack>
  );
}

function BottomNavBtn({ text, active = false, onClick }: { text: string, active?: boolean, onClick?: () => void }) {
  return (
    <Button
      onClick={onClick}
      sx={{
        color: active ? '#000' : '#fff',
        bgcolor: active ? '#fff' : 'transparent',
        borderRadius: '20px',
        px: 2.5,
        py: 0.5,
        textTransform: 'none',
        fontSize: '0.85rem',
        fontWeight: active ? 600 : 400,
        '&:hover': { bgcolor: active ? '#fff' : 'rgba(255,255,255,0.1)' }
      }}
    >
      {text}
    </Button>
  );
}