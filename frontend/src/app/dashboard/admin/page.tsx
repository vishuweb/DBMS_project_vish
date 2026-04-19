'use client';

import { useState, useEffect } from 'react';
import { Box, Typography, Grid, Paper, Button, Chip } from '@mui/material';
import AssignmentIcon from '@mui/icons-material/Assignment';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import CancelIcon from '@mui/icons-material/Cancel';
import EditNoteIcon from '@mui/icons-material/EditNote';
import ReplayIcon from '@mui/icons-material/Replay';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Link from 'next/link';

import DashboardLayout from '@/components/layout/DashboardLayout';
import StatCard from '@/components/dashboard/StatCard';
import api from '@/lib/api';

const SANS = '"Inter", "Roboto", "Helvetica", "Arial", sans-serif';

const MOCK_STATS = {
  total: 0,
  draft: 0,
  submitted: 0,
  approved: 0,
  rejected: 0,
  reverted: 0,
};

export default function AdminOverviewPage() {
  const [jnfStats, setJnfStats] = useState(MOCK_STATS);
  const [infStats, setInfStats] = useState(MOCK_STATS);
  const [alumniStats, setAlumniStats] = useState({ total: 0, submitted: 0 });
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      const u = JSON.parse(localStorage.getItem('user') || '{}') as Record<string, string>;
      setUser(u);
    } catch { /* ignore */ }

    const fetchStats = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/admin/stats');
        setJnfStats(data.jnf);
        setInfStats(data.inf);
        if (data.alumni) setAlumniStats(data.alumni);
      } catch (error) {
        console.error('Failed to fetch admin stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCardsData = (stats: typeof MOCK_STATS, prefix: string) => [
    {
      label: `Total ${prefix}s`,
      value: stats.total,
      icon: <AssignmentIcon fontSize="inherit" />,
      accent: '#7d0000',
    },
    {
      label: 'Approved',
      value: stats.approved,
      icon: <CheckCircleIcon fontSize="inherit" />,
      accent: '#15803d',
    },
    {
      label: 'Under review',
      value: stats.submitted,
      icon: <HourglassEmptyIcon fontSize="inherit" />,
      accent: '#c2410c',
    },
    {
      label: 'Rejected',
      value: stats.rejected,
      icon: <CancelIcon fontSize="inherit" />,
      accent: '#b91c1c',
    },
    {
      label: 'Reverted',
      value: stats.reverted,
      icon: <ReplayIcon fontSize="inherit" />,
      accent: '#92400e',
    },
    {
      label: 'Drafts',
      value: stats.draft,
      icon: <EditNoteIcon fontSize="inherit" />,
      accent: '#475569',
    },
  ];

  const firstName = user?.name?.split(/\s+/)[0] || 'Admin';

  return (
    <DashboardLayout>
      <Box
        sx={{
          p: { xs: 2, md: 4 },
          maxWidth: 1280,
          mx: 'auto',
          bgcolor: '#f3f5fa',
          minHeight: '100%',
        }}
      >
        <Box sx={{ mb: 3.5 }}>
          <Typography
            component="h1"
            sx={{
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: { xs: '1.35rem', sm: '1.5rem' },
              color: 'text.primary',
              letterSpacing: '-0.02em',
            }}
          >
            Overview
          </Typography>
          <Typography
            variant="body2"
            sx={{ fontFamily: SANS, color: 'text.secondary', mt: 0.5, maxWidth: 560 }}
          >
            {firstName}, here are placement-wide counts for job and internship forms, plus alumni
            mentorship.
          </Typography>
        </Box>

        {/* Alumni — brand-aligned, not loud */}
        <Paper
          elevation={0}
          sx={{
            mb: 3.5,
            p: { xs: 2, sm: 2.5 },
            borderRadius: '12px',
            border: '1px solid rgba(125, 0, 0, 0.12)',
            background: 'linear-gradient(105deg, #fffefb 0%, #ffffff 48%, #faf8f8 100%)',
            boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 2,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0 }}>
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #8a0303, #580000)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: '0 4px 12px rgba(88, 0, 0, 0.2)',
                }}
              >
                <PeopleAltIcon sx={{ fontSize: 24, color: '#fff' }} />
              </Box>
              <Box>
                <Typography
                  sx={{
                    fontFamily: SANS,
                    fontWeight: 800,
                    fontSize: { xs: '1.5rem', sm: '1.75rem' },
                    lineHeight: 1.1,
                    color: 'text.primary',
                    letterSpacing: '-0.02em',
                  }}
                >
                  {loading ? '—' : alumniStats.total}
                </Typography>
                <Typography
                  component="div"
                  sx={{
                    fontFamily: SANS,
                    fontSize: '0.875rem',
                    color: 'text.secondary',
                    mt: 0.25,
                    display: 'flex',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 1,
                  }}
                >
                  Alumni mentorship applications
                  {!loading && alumniStats.submitted > 0 && (
                    <Chip
                      label={`${alumniStats.submitted} pending`}
                      size="small"
                      sx={{
                        fontFamily: SANS,
                        fontWeight: 600,
                        fontSize: 11,
                        height: 22,
                        bgcolor: 'rgba(125, 0, 0, 0.08)',
                        color: '#7d0000',
                      }}
                    />
                  )}
                </Typography>
              </Box>
            </Box>
            <Button
              component={Link}
              href="/dashboard/admin/alumni"
              variant="contained"
              color="primary"
              endIcon={<ArrowForwardIcon sx={{ fontSize: 18 }} />}
              sx={{
                fontFamily: SANS,
                fontWeight: 700,
                borderRadius: '10px',
                px: 2.5,
                py: 1,
                textTransform: 'none',
                boxShadow: 'none',
              }}
            >
              View applications
            </Button>
          </Box>
        </Paper>

        <Section title="Job notification forms (JNF)">
          <Grid container spacing={2}>
            {statCardsData(jnfStats, 'JNF').map((card) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={card.label}>
                <StatCard {...card} loading={loading} />
              </Grid>
            ))}
          </Grid>
        </Section>

        <Section title="Internship notification forms (INF)" sx={{ mt: 3.5 }}>
          <Grid container spacing={2}>
            {statCardsData(infStats, 'INF').map((card) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={card.label}>
                <StatCard {...card} loading={loading} />
              </Grid>
            ))}
          </Grid>
        </Section>
      </Box>
    </DashboardLayout>
  );
}

function Section({
  title,
  children,
  sx,
}: {
  title: string;
  children: React.ReactNode;
  sx?: object;
}) {
  return (
    <Box sx={sx}>
      <Typography
        component="h2"
        sx={{
          fontFamily: SANS,
          fontWeight: 700,
          fontSize: '0.8125rem',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'text.secondary',
          mb: 1.5,
        }}
      >
        {title}
      </Typography>
      {children}
    </Box>
  );
}
