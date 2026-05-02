'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Grid,
  Paper,
  Button,
  Stack,
  Badge,
  IconButton,
  Popper,
  ClickAwayListener,
  Grow,
  Divider,
  Chip,
  Skeleton,
  Tooltip,
} from '@mui/material';
import AssignmentIcon from '@mui/icons-material/Assignment';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import CancelIcon from '@mui/icons-material/Cancel';
import EditNoteIcon from '@mui/icons-material/EditNote';
import ReplayIcon from '@mui/icons-material/Replay';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import DownloadIcon from '@mui/icons-material/Download';
import InboxIcon from '@mui/icons-material/Inbox';
import Link from 'next/link';

import DashboardLayout from '@/components/layout/DashboardLayout';
import StatCard from '@/components/dashboard/StatCard';
import api from '@/lib/api';
import { useAuth } from '@/lib/auth';

const SANS = '"Inter", "Roboto", "Helvetica", "Arial", sans-serif';

const MOCK_STATS = {
  total: 0,
  draft: 0,
  submitted: 0,
  approved: 0,
  rejected: 0,
  reverted: 0,
  change_requested: 0,
};

interface ChangeRequestItem {
  id: number;
  type: 'jnf' | 'inf';
  code: string;
  designation: string;
  company: string;
  reason: string;
  requested_at: string;
}

interface ChangeRequestData {
  total: number;
  jnf: { count: number; items: ChangeRequestItem[] };
  inf: { count: number; items: ChangeRequestItem[] };
}

export default function AdminOverviewPage() {
  const { user } = useAuth();
  const [jnfStats, setJnfStats] = useState(MOCK_STATS);
  const [infStats, setInfStats] = useState(MOCK_STATS);
  const [alumniStats, setAlumniStats] = useState({ total: 0 });
  const [loading, setLoading] = useState(false);

  // Change request state
  const [changeRequests, setChangeRequests] = useState<ChangeRequestData | null>(null);
  const [crLoading, setCrLoading] = useState(false);
  const [crOpen, setCrOpen] = useState(false);
  const crAnchorRef = useRef<HTMLButtonElement>(null);

  // Export state
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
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

    const fetchChangeRequests = async () => {
      setCrLoading(true);
      try {
        const { data } = await api.get('/admin/change-requests');
        setChangeRequests(data);
      } catch (error) {
        console.error('Failed to fetch change requests:', error);
      } finally {
        setCrLoading(false);
      }
    };

    fetchStats();
    fetchChangeRequests();
  }, []);

  const handleExportAuditLogs = async () => {
    setExporting(true);
    try {
      const res = await api.get('/admin/audit-logs/export?type=all', { responseType: 'blob' });
      const blob = new Blob([res.data], { type: 'application/json' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `audit_logs_all_${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(link.href);
    } catch {
      alert('Failed to export audit logs.');
    } finally {
      setExporting(false);
    }
  };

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
      label: 'Change Requests',
      value: stats.change_requested,
      icon: <HourglassEmptyIcon fontSize="inherit" />,
      accent: '#c2410c',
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
  const crTotal = changeRequests?.total ?? 0;
  const allCrItems: ChangeRequestItem[] = [
    ...(changeRequests?.jnf?.items ?? []),
    ...(changeRequests?.inf?.items ?? []),
  ].sort((a, b) => new Date(b.requested_at).getTime() - new Date(a.requested_at).getTime());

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
        {/* Header with Change Request Bell + Export Button */}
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
          <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
            <Box>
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

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              {/* Export All Audit Logs Button */}
              <Tooltip title="Export all audit logs as JSON">
                <Button
                  variant="outlined"
                  startIcon={<DownloadIcon />}
                  onClick={handleExportAuditLogs}
                  disabled={exporting}
                  size="small"
                  sx={{
                    fontFamily: SANS,
                    fontWeight: 600,
                    borderRadius: 2,
                    px: 2,
                    py: 0.7,
                    textTransform: 'none',
                    borderColor: '#059669',
                    color: '#059669',
                    '&:hover': { borderColor: '#047857', bgcolor: '#ecfdf5', color: '#047857' },
                  }}
                >
                  {exporting ? 'Exporting…' : 'Export Audit Logs'}
                </Button>
              </Tooltip>

              {/* Change Request Notification Bell */}
              <Tooltip title={crTotal > 0 ? `${crTotal} pending change request(s)` : 'No pending change requests'}>
                <IconButton
                  ref={crAnchorRef}
                  onClick={() => setCrOpen((prev) => !prev)}
                  sx={{
                    bgcolor: crTotal > 0 ? '#fef2f2' : '#f8fafc',
                    border: '1px solid',
                    borderColor: crTotal > 0 ? '#fca5a5' : 'rgba(0,0,0,0.08)',
                    borderRadius: 2,
                    width: 42,
                    height: 42,
                    transition: 'all 0.2s',
                    '&:hover': {
                      bgcolor: crTotal > 0 ? '#fee2e2' : '#f1f5f9',
                      transform: 'scale(1.05)',
                    },
                  }}
                >
                  <Badge
                    badgeContent={crLoading ? 0 : crTotal}
                    color="error"
                    max={99}
                    sx={{
                      '& .MuiBadge-badge': {
                        fontFamily: SANS,
                        fontWeight: 700,
                        fontSize: 11,
                        minWidth: 20,
                        height: 20,
                      },
                    }}
                  >
                    <NotificationsActiveIcon sx={{ fontSize: 22, color: crTotal > 0 ? '#dc2626' : '#64748b' }} />
                  </Badge>
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
        </Box>

        {/* Change Requests Dropdown Popper */}
        <Popper
          open={crOpen}
          anchorEl={crAnchorRef.current}
          placement="bottom-end"
          transition
          style={{ zIndex: 1300 }}
        >
          {({ TransitionProps }) => (
            <Grow {...TransitionProps} style={{ transformOrigin: 'right top' }}>
              <Paper
                elevation={8}
                sx={{
                  mt: 1,
                  borderRadius: 3,
                  width: 400,
                  maxHeight: 480,
                  overflow: 'auto',
                  border: '1px solid rgba(0,0,0,0.08)',
                }}
              >
                <ClickAwayListener onClickAway={() => setCrOpen(false)}>
                  <Box>
                    {/* Dropdown Header */}
                    <Box
                      sx={{
                        px: 2.5,
                        py: 2,
                        borderBottom: '1px solid rgba(0,0,0,0.06)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <NotificationsActiveIcon sx={{ fontSize: 18, color: '#7d0000' }} />
                        <Typography sx={{ fontFamily: SANS, fontWeight: 700, fontSize: 14, color: '#0f172a' }}>
                          Change Requests
                        </Typography>
                      </Box>
                      <Chip
                        label={crLoading ? '…' : crTotal}
                        size="small"
                        sx={{
                          bgcolor: crTotal > 0 ? '#fef2f2' : '#f8fafc',
                          color: crTotal > 0 ? '#dc2626' : '#64748b',
                          fontWeight: 700,
                          fontFamily: SANS,
                          fontSize: 11,
                          height: 22,
                        }}
                      />
                    </Box>

                    {/* Dropdown Body */}
                    {crLoading ? (
                      <Box sx={{ p: 2.5 }}>
                        {[1, 2, 3].map((i) => (
                          <Skeleton key={i} height={56} sx={{ mb: 1, borderRadius: 2 }} />
                        ))}
                      </Box>
                    ) : allCrItems.length === 0 ? (
                      /* Empty State */
                      <Box sx={{ py: 5, px: 3, textAlign: 'center' }}>
                        <InboxIcon sx={{ fontSize: 48, color: '#cbd5e1', mb: 1.5 }} />
                        <Typography sx={{ fontFamily: SANS, fontWeight: 600, fontSize: 14, color: '#64748b' }}>
                          No pending change requests
                        </Typography>
                        <Typography sx={{ fontFamily: SANS, fontSize: 12, color: '#94a3b8', mt: 0.5 }}>
                          All change requests have been resolved.
                        </Typography>
                      </Box>
                    ) : (
                      <Box sx={{ py: 1 }}>
                        {/* JNF Section */}
                        {(changeRequests?.jnf?.count ?? 0) > 0 && (
                          <>
                            <Typography
                              sx={{
                                px: 2.5,
                                py: 1,
                                fontFamily: SANS,
                                fontWeight: 600,
                                fontSize: 10,
                                letterSpacing: '0.1em',
                                textTransform: 'uppercase',
                                color: '#8a0303',
                              }}
                            >
                              JNF ({changeRequests?.jnf?.count})
                            </Typography>
                            {changeRequests?.jnf?.items.map((item) => (
                              <ChangeRequestRow key={`jnf-${item.id}`} item={item} onClose={() => setCrOpen(false)} />
                            ))}
                            {(changeRequests?.inf?.count ?? 0) > 0 && (
                              <Divider sx={{ my: 0.5 }} />
                            )}
                          </>
                        )}

                        {/* INF Section */}
                        {(changeRequests?.inf?.count ?? 0) > 0 && (
                          <>
                            <Typography
                              sx={{
                                px: 2.5,
                                py: 1,
                                fontFamily: SANS,
                                fontWeight: 600,
                                fontSize: 10,
                                letterSpacing: '0.1em',
                                textTransform: 'uppercase',
                                color: '#8a0303',
                              }}
                            >
                              INF ({changeRequests?.inf?.count})
                            </Typography>
                            {changeRequests?.inf?.items.map((item) => (
                              <ChangeRequestRow key={`inf-${item.id}`} item={item} onClose={() => setCrOpen(false)} />
                            ))}
                          </>
                        )}
                      </Box>
                    )}
                  </Box>
                </ClickAwayListener>
              </Paper>
            </Grow>
          )}
        </Popper>

        {/* Alumni Section */}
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

        {/* JNF / INF Stats */}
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

/* ── Change Request Row ─────────────────────────────────────────────────── */

function ChangeRequestRow({ item, onClose }: { item: ChangeRequestItem; onClose: () => void }) {
  const detailUrl = item.type === 'jnf'
    ? `/dashboard/admin/jnfs/${item.id}`
    : `/dashboard/admin/infs/${item.id}`;

  const requestedDate = item.requested_at
    ? new Date(item.requested_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
    : '—';

  return (
    <Box
      component={Link}
      href={detailUrl}
      onClick={onClose}
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 1.5,
        px: 2.5,
        py: 1.5,
        textDecoration: 'none',
        color: 'inherit',
        transition: 'background 0.15s',
        '&:hover': { bgcolor: '#f8fafc' },
      }}
    >
      <Box
        sx={{
          width: 32,
          height: 32,
          borderRadius: '8px',
          background: item.type === 'jnf'
            ? 'linear-gradient(135deg, #7d0000, #4a0000)'
            : 'linear-gradient(135deg, #1e40af, #1e3a8a)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          mt: 0.25,
        }}
      >
        <Typography sx={{ fontFamily: SANS, fontWeight: 700, fontSize: 10, color: '#fff' }}>
          {item.type.toUpperCase()}
        </Typography>
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <Typography sx={{ fontFamily: SANS, fontWeight: 700, fontSize: 13, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {item.company}
          </Typography>
          <Typography sx={{ fontFamily: 'monospace', fontWeight: 600, fontSize: 11, color: '#7d0000' }}>
            {item.code}
          </Typography>
        </Box>
        <Typography sx={{ fontFamily: SANS, fontSize: 11, color: '#64748b', mt: 0.25, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {item.reason || 'No reason provided'}
        </Typography>
      </Box>
      <Typography sx={{ fontFamily: SANS, fontSize: 10, color: '#94a3b8', fontWeight: 500, whiteSpace: 'nowrap', mt: 0.5 }}>
        {requestedDate}
      </Typography>
    </Box>
  );
}

/* ── Shared Layout Components ───────────────────────────────────────────── */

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
