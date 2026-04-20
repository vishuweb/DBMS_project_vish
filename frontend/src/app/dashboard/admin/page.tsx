'use client';

import { useState, useEffect } from 'react';
import { Box, Typography, Grid, Paper, Button, Stack } from '@mui/material';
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
  const [alumniStats, setAlumniStats] = useState({ total: 0 });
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
        if (data.alumni) {
          setAlumniStats({ total: data.alumni.total ?? 0 });
        }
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
          p: { xs: 2, md: 3.5 },
          pb: 6,
          maxWidth: 1200,
          mx: 'auto',
          minHeight: '100%',
          background: '#f3f5fa',
        }}
      >
        <Box
          sx={{
            mb: 3,
            p: { xs: 2.25, sm: 2.75 },
            borderRadius: 2.5,
            bgcolor: '#ffffff',
            border: '1px solid rgba(15, 23, 42, 0.08)',
            boxShadow: '0 6px 20px rgba(15, 23, 42, 0.04)',
          }}
        >
          <Typography
            component="h1"
            sx={{
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: { xs: '1.35rem', sm: '1.55rem' },
              color: '#0f172a',
              letterSpacing: '-0.03em',
              lineHeight: 1.2,
            }}
          >
            Overview
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontFamily: SANS,
              color: 'text.secondary',
              mt: 1,
              maxWidth: 520,
              lineHeight: 1.6,
            }}
          >
            {firstName}, here are placement-wide counts for job and internship forms, plus alumni
            mentorship.
          </Typography>
        </Box>

        <Paper
          elevation={0}
          sx={{
            mb: 4,
            p: { xs: 2.25, sm: 3 },
            borderRadius: 3,
            border: '1px solid rgba(15, 23, 42, 0.07)',
            bgcolor: '#fff',
            boxShadow: '0 4px 20px rgba(15, 23, 42, 0.06)',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 2.5,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.25, minWidth: 0 }}>
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 2,
                  background: 'linear-gradient(145deg, #9a0a0a 0%, #5c0000 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: '0 6px 16px rgba(92, 0, 0, 0.22)',
                }}
              >
                <PeopleAltIcon sx={{ fontSize: 26, color: '#fff' }} />
              </Box>
              <Box>
                <Typography
                  sx={{
                    fontFamily: SANS,
                    fontWeight: 800,
                    fontSize: { xs: '1.5rem', sm: '1.8rem' },
                    lineHeight: 1.05,
                    color: '#0f172a',
                    letterSpacing: '-0.03em',
                  }}
                >
                  {loading ? '—' : alumniStats.total}
                </Typography>
                <Typography
                  sx={{
                    fontFamily: SANS,
                    fontSize: '0.9375rem',
                    color: 'text.secondary',
                    mt: 0.5,
                    fontWeight: 500,
                  }}
                >
                  Alumni mentorship applications
                </Typography>
              </Box>
            </Box>
            <Button
              component={Link}
              href="/dashboard/admin/alumni"
              variant="contained"
              color="primary"
              size="medium"
              endIcon={<ArrowForwardIcon sx={{ fontSize: 18 }} />}
              sx={{
                fontFamily: SANS,
                fontWeight: 600,
                borderRadius: 2,
                px: 2,
                py: 0.8,
                textTransform: 'none',
                boxShadow: 'none',
                '&:hover': { boxShadow: '0 4px 12px rgba(92, 0, 0, 0.2)' },
              }}
            >
              View applications
            </Button>
          </Box>
        </Paper>

        <Stack spacing={3}>
          <SectionCard>
            <Section kicker="Job postings" title="Job notification forms (JNF)">
              <Grid container spacing={1.75}>
                {statCardsData(jnfStats, 'JNF').map((card) => (
                  <Grid size={{ xs: 12, sm: 6, md: 4 }} key={card.label}>
                    <StatCard {...card} loading={loading} />
                  </Grid>
                ))}
              </Grid>
            </Section>
          </SectionCard>

          <SectionCard>
            <Section kicker="Internships" title="Internship notification forms (INF)">
              <Grid container spacing={1.75}>
                {statCardsData(infStats, 'INF').map((card) => (
                  <Grid size={{ xs: 12, sm: 6, md: 4 }} key={card.label}>
                    <StatCard {...card} loading={loading} />
                  </Grid>
                ))}
              </Grid>
            </Section>
          </SectionCard>
        </Stack>
      </Box>
    </DashboardLayout>
  );
}

function SectionCard({ children }: { children: React.ReactNode }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, sm: 2.5 },
        borderRadius: 2.5,
        bgcolor: '#ffffff',
        border: '1px solid rgba(15, 23, 42, 0.08)',
        boxShadow: '0 6px 18px rgba(15, 23, 42, 0.04)',
      }}
    >
      {children}
    </Paper>
  );
}

function Section({
  kicker,
  title,
  children,
  sx,
}: {
  kicker: string;
  title: string;
  children: React.ReactNode;
  sx?: object;
}) {
  return (
    <Box sx={sx}>
      <Box sx={{ mb: 2.25 }}>
        <Typography
          sx={{
            fontFamily: SANS,
            fontWeight: 600,
            fontSize: '0.6875rem',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: '#8a0303',
            mb: 0.5,
          }}
        >
          {kicker}
        </Typography>
        <Typography
          component="h2"
          sx={{
            fontFamily: SANS,
            fontWeight: 700,
            fontSize: '1.0625rem',
            letterSpacing: '-0.02em',
            color: '#0f172a',
            lineHeight: 1.3,
          }}
        >
          {title}
        </Typography>
      </Box>
      {children}
    </Box>
  );
}
