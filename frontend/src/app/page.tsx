'use client';

import Link from 'next/link';
import { Box, Button, Container, Paper, Typography } from '@mui/material';

export default function HomePage() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: '#f3f5fa',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <Container maxWidth="lg">
        <Paper elevation={4} sx={{ p: 6 }}>
          <Typography variant="h3" fontWeight={700} gutterBottom sx={{ textAlign: 'center', mb: 2 }}>
            Welcome to IIT (ISM) Dhanbad CDC Portal
          </Typography>

          <Typography variant="h6" sx={{ mb: 6, textAlign: 'center', color: 'text.secondary' }}>
            Choose your profile to continue
          </Typography>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {/* Recruiter Section */}
            <Paper variant="outlined" sx={{ p: 4, flex: 1, minWidth: 300, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Typography variant="h5" fontWeight={600}>
                For Recruiters
              </Typography>
              <Typography variant="body1" sx={{ flexGrow: 1, color: 'text.secondary' }}>
                Register your company, manage profiles, and create Job Notification Forms online.
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                <Button
                  component={Link}
                  href="/register"
                  variant="contained"
                  color="primary"
                  fullWidth
                >
                  Register
                </Button>

                <Button
                  component={Link}
                  href="/login"
                  variant="outlined"
                  color="primary"
                  fullWidth
                >
                  Login
                </Button>
              </Box>
            </Paper>

            {/* Alumni Section */}
            <Paper variant="outlined" sx={{ p: 4, flex: 1, minWidth: 300, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Typography variant="h5" fontWeight={600}>
                For Alumni
              </Typography>
              <Typography variant="body1" sx={{ flexGrow: 1, color: 'text.secondary' }}>
                Connect with the institute, mentor students, and explore alumni opportunities.
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                <Button
                  component={Link}
                  href="/alumni"
                  variant="contained"
                  color="secondary"
                  fullWidth
                >
                  Enter Alumni Portal
                </Button>
              </Box>
            </Paper>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}