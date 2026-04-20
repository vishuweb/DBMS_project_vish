'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  AppBar,
  Box,
  Button,
  Container,
  Paper,
  Stack,
  Toolbar,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

export default function ContactPage() {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f3f5fa' }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: 'primary.main',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        <Container maxWidth="xl">
          <Toolbar sx={{ minHeight: '70px !important', px: { xs: 1, md: 2 }, justifyContent: 'space-between' }}>
            <Stack direction="row" spacing={2} alignItems="center">
              <Box
                sx={{
                  width: 45,
                  height: 45,
                  position: 'relative',
                  bgcolor: '#fff',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                }}
              >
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

            <Button
              variant="contained"
              component={Link}
              href="/"
              startIcon={<ArrowBackIcon />}
              sx={{
                bgcolor: 'transparent',
                color: '#ffffff',
                border: '1px solid rgba(255,255,255,0.5)',
                borderRadius: '24px',
                px: 2.5,
                py: 0.8,
                textTransform: 'none',
                fontWeight: 600,
                '&:hover': {
                  bgcolor: 'rgba(255,255,255,0.1)',
                },
              }}
            >
              Back to Home
            </Button>
          </Toolbar>
        </Container>
      </AppBar>

      <Box sx={{ bgcolor: 'primary.main', color: '#fff', py: 4 }}>
        <Container maxWidth="lg">
          <Typography variant="h4" sx={{ fontWeight: 800, fontSize: { xs: 24, md: 30 }, mb: 2 }}>
            Contact CDC
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <Paper
              elevation={0}
              sx={{
                px: 2,
                py: 1.25,
                borderRadius: 2,
                bgcolor: 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(255,255,255,0.2)',
              }}
            >
              <Typography sx={{ fontSize: { xs: 16, md: 18 }, fontWeight: 600, wordBreak: 'break-word' }}>
                Phone: +91-326-223-5803 (Office)
              </Typography>
            </Paper>
            <Paper
              elevation={0}
              sx={{
                px: 2,
                py: 1.25,
                borderRadius: 2,
                bgcolor: 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(255,255,255,0.2)',
              }}
            >
              <Typography sx={{ fontSize: { xs: 16, md: 18 }, fontWeight: 600, wordBreak: 'break-word' }}>
                Email: cdc@iitism.ac.in
              </Typography>
            </Paper>
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
        <MessageCard
          title="Director's Message"
          message="Dear Recruiter(s), The institute has a legacy of producing best workforce for the nation and the world. The alumni of this institute today don the most challenging and demanding roles in the industry. This is testimony to the trust and belief that the industry has bestowed in us for years. The enlightenment of the students would not be possible but for the strong bond that IIT (ISM), Dhanbad cherishes with the industrial world. We look forward to traverse higher trajectories of excellence. My very best wishes."
          author="Prof. Sukumar Mishra"
          designation="Director, IIT (ISM) Dhanbad"
        />

        <MessageCard
          title="Chairperson, (CDC)'s Message"
          message="Dear Recruiter(s), Strong networking with industries and academia across the country and abroad has geared a recent overhaul in our academic curriculum, research facilities and laboratories. Long standing connection with our alumni and their mentorship to students has been a constant support to the CDC in empowering them. Thus, we invite you to collaborate with us to meet your HR needs and promote your brands in our institute. Please reach at the CDC with all opportunities of internships and employment. Our students have potential to contribute in a big way to the growth and development of organizations they would work for. With best regards!"
          author="Prof. Saumya Singh"
          designation="Chairperson, (CDC), IIT (ISM) Dhanbad"
        />
      </Container>
    </Box>
  );
}

function MessageCard({
  title,
  message,
  author,
  designation,
}: {
  title: string;
  message: string;
  author: string;
  designation: string;
}) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, md: 3 },
        mb: 3,
        borderRadius: '6px',
        border: '1px solid rgba(15,23,42,0.08)',
        bgcolor: '#f8f9fb',
      }}
    >
      <Typography
        variant="h4"
        sx={{
          fontWeight: 700,
          color: '#4a0000',
          fontSize: { xs: '1.75rem', md: '2.2rem' },
          mb: 1.5,
        }}
      >
        {title}
      </Typography>

      <Box sx={{ minWidth: 260 }}>
        <Typography sx={{ color: '#1f2937', lineHeight: 1.7, fontSize: { xs: '0.98rem', md: '1.05rem' } }}>
          {message}
        </Typography>

        <Box sx={{ mt: 3 }}>
          <Typography sx={{ fontWeight: 700, color: '#4a0000', fontSize: { xs: '1.3rem', md: '1.55rem' } }}>
            {author}
          </Typography>
          <Typography sx={{ fontWeight: 600, color: '#111827', fontSize: { xs: '0.95rem', md: '1.05rem' } }}>
            {designation}
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
}
