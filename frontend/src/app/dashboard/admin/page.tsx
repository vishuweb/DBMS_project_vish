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
      const u = JSON.parse(localStorage.getItem('user') || '{}');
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
      color: '#6366f1',
      bgGradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    },
    {
      label: 'Approved',
      value: stats.approved,
      icon: <CheckCircleIcon fontSize="inherit" />,
      color: '#16a34a',
      bgGradient: 'linear-gradient(135deg, #16a34a, #22c55e)',
    },
    {
      label: 'Under Review',
      value: stats.submitted,
      icon: <HourglassEmptyIcon fontSize="inherit" />,
      color: '#d97706',
      bgGradient: 'linear-gradient(135deg, #d97706, #f59e0b)',
    },
    {
      label: 'Rejected',
      value: stats.rejected,
      icon: <CancelIcon fontSize="inherit" />,
      color: '#dc2626',
      bgGradient: 'linear-gradient(135deg, #dc2626, #ef4444)',
    },
    {
      label: 'Reverted (Need Changes)',
      value: stats.reverted,
      icon: <ReplayIcon fontSize="inherit" />,
      color: '#7d0000',
      bgGradient: 'linear-gradient(135deg, #7d0000, #4a0000)',
    },
    {
      label: 'Drafts',
      value: stats.draft,
      icon: <EditNoteIcon fontSize="inherit" />,
      color: '#64748b',
      bgGradient: 'linear-gradient(135deg, #64748b, #94a3b8)',
    },
  ];

  return (
    <DashboardLayout>
      <Box sx={{ p: { xs: 2, md: 4 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4, flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="h5" fontWeight={800} color="text.primary">
              Admin Portal Overview
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              Platform-wide statistics for JNFs, INFs, and alumni mentorship applications.
            </Typography>
          </Box>
        </Box>

        {/* ── Alumni Summary Banner ─────────────────────────────────── */}
        <Paper
          elevation={0}
          sx={{
            mb: 4,
            p: 3,
            borderRadius: '16px',
            background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: '14px',
                bgcolor: 'rgba(255,255,255,0.18)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <PeopleAltIcon sx={{ fontSize: 26, color: '#fff' }} />
            </Box>
            <Box>
              <Typography variant="h4" fontWeight={800} lineHeight={1}>
                {loading ? '—' : alumniStats.total}
              </Typography>
              <Typography variant="body2" component="div" sx={{ color: 'rgba(255,255,255,0.8)', mt: 0.3, display: 'flex', alignItems: 'center' }}>
                Alumni Mentorship Applications
                {!loading && alumniStats.submitted > 0 && (
                  <Chip
                    label={`${alumniStats.submitted} pending`}
                    size="small"
                    sx={{ ml: 1.5, bgcolor: 'rgba(255,255,255,0.25)', color: '#fff', fontWeight: 700, fontSize: 11, height: 20 }}
                  />
                )}
              </Typography>
            </Box>
          </Box>
          <Button
            component={Link}
            href="/dashboard/admin/alumni"
            variant="contained"
            endIcon={<ArrowForwardIcon />}
            sx={{
              bgcolor: 'rgba(255,255,255,0.2)',
              color: '#fff',
              fontWeight: 700,
              borderRadius: '12px',
              px: 3,
              py: 1,
              backdropFilter: 'blur(4px)',
              border: '1px solid rgba(255,255,255,0.3)',
              '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' },
              boxShadow: 'none',
            }}
          >
            View All Applications
          </Button>
        </Paper>

        {/* ── JNF Stats ─────────────────────────────────────────────── */}
        <Typography variant="h6" fontWeight={700} color="text.primary" sx={{ mb: 2 }}>
          JNF Statistics
        </Typography>
        <Grid container spacing={2.5} sx={{ mb: 5 }}>
          {statCardsData(jnfStats, 'JNF').map((card) => (
            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 4 }} key={card.label}>
              <StatCard {...card} loading={loading} />
            </Grid>
          ))}
        </Grid>

        {/* ── INF Stats ─────────────────────────────────────────────── */}
        <Typography variant="h6" fontWeight={700} color="text.primary" sx={{ mb: 2 }}>
          INF Statistics
        </Typography>
        <Grid container spacing={2.5} sx={{ mb: 4 }}>
          {statCardsData(infStats, 'INF').map((card) => (
            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 4 }} key={card.label}>
              <StatCard {...card} loading={loading} />
            </Grid>
          ))}
        </Grid>
      </Box>
    </DashboardLayout>
  );
}
