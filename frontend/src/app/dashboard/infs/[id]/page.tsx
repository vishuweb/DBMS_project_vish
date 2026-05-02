'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Grid, Paper, Chip, Button, Skeleton, Avatar, Alert,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DownloadIcon from '@mui/icons-material/Download';
import BusinessIcon from '@mui/icons-material/Business';
import WorkIcon from '@mui/icons-material/Work';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import SchoolIcon from '@mui/icons-material/School';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import InfStatusChip from '@/components/dashboard/InfStatusChip';
import api from '@/lib/api';
import { isStoredAdmin } from '@/lib/dashboardRole';
import { formatIstDateTime } from '@/lib/formatIst';
import EligibilityWizardDisplay from '@/components/shared/EligibilityWizardDisplay';

const formatCurrency = (val: number | null, currency: string) => {
  if (!val) return '—';
  return `${currency.includes('INR') ? '₹' : ''}${val.toLocaleString()} ${currency}`;
};

function SectionCard({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Paper elevation={0} sx={{ borderRadius: '16px', border: '1px solid rgba(0,0,0,0.06)', overflow: 'hidden', mb: 3 }}>
      <Box sx={{ px: 3, py: 2, display: 'flex', alignItems: 'center', gap: 1.5, borderBottom: '1px solid rgba(0,0,0,0.05)', bgcolor: '#fafbff' }}>
        <Box sx={{ color: '#7d0000' }}>{icon}</Box>
        <Typography variant="subtitle1" fontWeight={700} fontSize={15}>{title}</Typography>
      </Box>
      <Box sx={{ p: 3 }}>{children}</Box>
    </Paper>
  );
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <Box sx={{ display: 'flex', gap: 2, py: 1, '&:not(:last-child)': { borderBottom: '1px solid rgba(0,0,0,0.04)' } }}>
      <Typography variant="body2" color="text.secondary" sx={{ minWidth: 160, fontWeight: 500, fontSize: 13 }}>{label}</Typography>
      <Box component="span" sx={{ fontWeight: 500, fontSize: 13 }}>
        {value || '—'}
      </Box>
    </Box>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function InfDetailPage({ params }: { params: any }) {
  const router = useRouter();
  const resolvedParams = params instanceof Promise ? params : Promise.resolve(params);
  const [id, setId] = useState<string | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [inf, setInf] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    if (isStoredAdmin()) router.replace('/dashboard/admin');
  }, [router]);

  useEffect(() => {
    resolvedParams.then((p) => {
      setId(p.id);
    });
  }, [params]);

  const loadInf = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setFetchError(null);
    try {
      const res = await api.get(`/infs/${id}`);
      setInf(res.data);
    } catch (e: unknown) {
      setInf(null);
      const msg =
        typeof e === 'object' && e !== null && 'response' in e
          ? (e as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      setFetchError(msg || 'Could not load this INF. Check your connection or try again.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadInf();
  }, [loadInf]);

  if (loading || !id) {
    return (
      <DashboardLayout>
        <Box sx={{ p: 4 }}>
          <Skeleton height={40} width={200} sx={{ mb: 2 }} />
          <Grid container spacing={3}>
            {Array.from({ length: 6 }).map((_, i) => (
              <Grid size={{ xs: 12, md: 6 }} key={i}>
                <Skeleton variant="rectangular" height={150} sx={{ borderRadius: 2 }} />
              </Grid>
            ))}
          </Grid>
        </Box>
      </DashboardLayout>
    );
  }

  if (!loading && id && !inf && fetchError) {
    return (
      <DashboardLayout>
        <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 560 }}>
          <Button component={Link} href="/dashboard/infs" startIcon={<ArrowBackIcon />} sx={{ color: 'text.secondary', mb: 2 }}>
            Back to INFs
          </Button>
          <Alert severity="error" sx={{ mb: 2 }}>
            {fetchError}
          </Alert>
          <Button variant="contained" onClick={() => void loadInf()}>
            Retry
          </Button>
        </Box>
      </DashboardLayout>
    );
  }

  if (!inf) return null;

  return (
    <DashboardLayout>
      <Box sx={{ p: { xs: 2, md: 4 } }}>
        {/* Header */}
        <Box sx={{ mb: 3 }}>
          <Button component={Link} href="/dashboard/infs" startIcon={<ArrowBackIcon />} sx={{ color: 'text.secondary', mb: 2, fontWeight: 500, fontSize: 13 }}>
            Back to Dashboard
          </Button>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
                <Typography variant="h5" fontWeight={800}>{inf.designation}</Typography>
                <InfStatusChip status={inf.status} />
              </Box>
              <Typography variant="body2" color="text.secondary">
                {inf.inf_code} &nbsp;·&nbsp; {inf.department_function} &nbsp;·&nbsp; Cycle: {inf.recruitment_cycle}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
              {inf.status !== 'draft' && (
                <Button
                  variant="contained"
                  startIcon={<DownloadIcon />}
                  onClick={async () => {
                    try {
                      const res = await api.get(`/pdf/inf/${id}`, { responseType: 'blob' });
                      const blob = new Blob([res.data], { type: 'application/pdf' });
                      const link = document.createElement('a');
                      link.href = URL.createObjectURL(blob);
                      link.download = `INF_${inf.inf_code || id}.pdf`;
                      link.click();
                      URL.revokeObjectURL(link.href);
                    } catch {
                      alert('Failed to download PDF. Please try again.');
                    }
                  }}
                  sx={{
                    background: 'linear-gradient(90deg, #065f46, #059669)',
                    borderRadius: '12px',
                    px: 3,
                    py: 1.2,
                    fontWeight: 700,
                    fontSize: 13,
                    boxShadow: '0 4px 14px rgba(5,150,105,0.3)',
                    '&:hover': { background: 'linear-gradient(90deg, #047857, #10b981)', boxShadow: '0 6px 20px rgba(5,150,105,0.4)' },
                  }}
                >
                  Download PDF
                </Button>
              )}
              <Box sx={{ px: 3, py: 1.5, borderRadius: '12px', background: 'linear-gradient(135deg, #1f0101, #4a0000)', color: '#fff', textAlign: 'center' }}>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', display: 'block', fontSize: 10, letterSpacing: 1 }}>
                  SUBMITTED
                </Typography>
                <Typography variant="body2" fontWeight={700} fontSize={13}>
                  {inf.submitted_at ? formatIstDateTime(inf.submitted_at) : 'Not submitted'}
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, lg: 8 }}>
            {/* Profile */}
            <SectionCard title="Internship Profile" icon={<WorkIcon />}>
              <InfoRow label="Designation" value={inf.designation} />
              <InfoRow label="Contact Person" value={inf.contact_name} />
              <InfoRow label="Internship Type" value={inf.internship_type || 'Summer'} />
              <InfoRow label="Duration" value={inf.duration_weeks ? `${inf.duration_weeks} Weeks` : '—'} />
              <InfoRow label="Location" value={<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}><LocationOnIcon sx={{ fontSize: 14 }} />{inf.location_text} ({inf.location_type?.replace('_', ' ')})</Box>} />
              <InfoRow label="Start Date" value={inf.start_date ? new Date(inf.start_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) : null} />
              <InfoRow label="Interns Expected" value={`${inf.min_recruits ?? '—'} – ${inf.max_recruits ?? '—'}`} />
              
              {inf.job_description && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.6, fontSize: 11 }}>Internship Description</Typography>
                  <Typography variant="body2" sx={{ mt: 0.5, whiteSpace: 'pre-wrap', lineHeight: 1.7, color: 'text.secondary' }}>{inf.job_description}</Typography>
                </Box>
              )}
              {inf.responsibilities && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.6, fontSize: 11 }}>Responsibilities</Typography>
                  <Typography variant="body2" sx={{ mt: 0.5, whiteSpace: 'pre-wrap', lineHeight: 1.7, color: 'text.secondary' }}>{inf.responsibilities}</Typography>
                </Box>
              )}
              {inf.skills_required && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.6, fontSize: 11, mb: 1, display: 'block' }}>Skills Required</Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8 }}>
                    {inf.skills_required.split(',').map((s: string) => (
                      <Chip key={s.trim()} label={s.trim()} size="small" sx={{ bgcolor: '#fdf2f2', color: '#1d4ed8', fontWeight: 500, fontSize: 12, borderRadius: '6px' }} />
                    ))}
                  </Box>
                </Box>
              )}
            </SectionCard>

            {/* Stipend Details */}
            <SectionCard title="Stipend & PPO Details" icon={<AttachMoneyIcon />}>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
                Currency: {inf.currency_type || 'INR (₹)'}
              </Typography>

              {/* Base Monthly */}
              {inf.stipend_monthly && (
                <Box sx={{ mb: 2, p: 2, bgcolor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '12px' }}>
                  <Typography variant="caption" color="#166534" fontWeight={700}>Base Monthly Stipend</Typography>
                  <Typography variant="h6" color="#15803d" fontWeight={800}>{formatCurrency(inf.stipend_monthly, inf.currency_type)}</Typography>
                  {inf.stipend_breakup && (
                    <Typography variant="body2" mt={0.5} color="#166534">{inf.stipend_breakup}</Typography>
                  )}
                </Box>
              )}

              {/* Per program stipend */}
              {inf.allowed_programs?.map((ap: any) => (
                ap.stipend_detail && ap.stipend_detail.monthly_stipend && (
                  <Box key={ap.id} sx={{ mb: 1.5, p: 1.5, borderRadius: '10px', border: '1px solid #e0e7ff', bgcolor: '#fafbff' }}>
                    <Typography variant="body2" fontWeight={700} color="#7d0000" mb={1}>{ap.program_department_map?.display_name || `Program #${ap.id}`}</Typography>
                    <Box sx={{ display: 'flex', gap: 2 }}>
                      <Box>
                        <Typography variant="caption" color="text.secondary">Monthly Stipend</Typography>
                        <Typography variant="body2" fontWeight={600}>{formatCurrency(ap.stipend_detail.monthly_stipend, inf.currency_type)}</Typography>
                      </Box>
                      {ap.stipend_detail.total_stipend && (
                        <Box>
                          <Typography variant="caption" color="text.secondary">Total Stipend (Max)</Typography>
                          <Typography variant="body2" fontWeight={600}>{formatCurrency(ap.stipend_detail.total_stipend, inf.currency_type)}</Typography>
                        </Box>
                      )}
                    </Box>
                  </Box>
                )
              ))}

              {/* PPO */}
              <Box sx={{ mt: 3, pt: 3, borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                  <EmojiEventsIcon sx={{ color: '#f59e0b', fontSize: 20 }} />
                  <Typography variant="subtitle2" fontWeight={700}>Pre-Placement Offer (PPO)</Typography>
                </Box>
                {inf.ppo_available ? (
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant="caption" color="text.secondary">Indicative PPO CTC</Typography>
                      <Typography variant="body1" fontWeight={700}>{inf.ppo_ctc ? formatCurrency(inf.ppo_ctc, inf.currency_type) : 'TBD'}</Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant="caption" color="text.secondary">PPO Details</Typography>
                      <Typography variant="body2">{inf.ppo_details || 'Based on performance review'}</Typography>
                    </Grid>
                  </Grid>
                ) : (
                  <Typography variant="body2" color="text.secondary">PPO is not available for this internship.</Typography>
                )}
              </Box>
            </SectionCard>

            {/* Selection Rounds */}
            <SectionCard title="Selection Process" icon={<AssignmentTurnedInIcon />}>
              {(inf.selection_rounds || []).map((round: any, idx: number) => (
                <Box key={round.id} sx={{ display: 'flex', gap: 2, mb: idx < (inf.selection_rounds.length - 1) ? 2 : 0, pb: idx < (inf.selection_rounds.length - 1) ? 2 : 0, borderBottom: idx < (inf.selection_rounds.length - 1) ? '1px solid rgba(0,0,0,0.05)' : 'none' }}>
                  <Box sx={{ width: 36, height: 36, borderRadius: '10px', background: 'linear-gradient(135deg, #7d0000, #4a0000)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 14, flexShrink: 0 }}>
                    {round.round_order}
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.3 }}>
                      <Typography variant="body2" fontWeight={700} fontSize={14}>{round.round_type}</Typography>
                    </Box>
                    <Typography variant="caption" color="text.secondary">{round.mode} &nbsp;·&nbsp; {round.duration_minutes} min</Typography>
                    {round.description && <Typography variant="body2" color="text.secondary" fontSize={13} mt={0.3}>{round.description}</Typography>}
                  </Box>
                </Box>
              ))}
            </SectionCard>
          </Grid>

          <Grid size={{ xs: 12, lg: 4 }}>
            {/* Company Info */}
            <SectionCard title="Company" icon={<BusinessIcon />}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <Avatar sx={{ bgcolor: '#7d0000', width: 44, height: 44, fontSize: 18, fontWeight: 700 }}>
                  {(inf.company?.company_name || 'C').charAt(0)}
                </Avatar>
                <Box>
                  <Typography variant="body2" fontWeight={700}>{inf.company?.company_name}</Typography>
                  <Typography variant="caption" color="text.secondary">{inf.company?.industry}</Typography>
                </Box>
              </Box>
              <InfoRow label="City" value={inf.company?.city} />
              <InfoRow label="Country" value={inf.company?.country} />
              {inf.company?.website && (
                <InfoRow label="Website" value={<a href={inf.company.website} target="_blank" rel="noreferrer" style={{ color: '#7d0000' }}>{inf.company.website.replace('https://', '')}</a>} />
              )}
            </SectionCard>

            {/* Eligibility */}
            <SectionCard title="Eligibility Criteria" icon={<SchoolIcon />}>
              {inf.eligibility_rule ? (
                <>
                  <InfoRow label="Minimum CGPA" value={inf.eligibility_rule.min_cgpa ? `${inf.eligibility_rule.min_cgpa} / 10` : null} />
                  <InfoRow label="Max Backlogs" value={inf.eligibility_rule.max_backlogs_allowed?.toString()} />
                  <InfoRow label="Active Backlogs" value={inf.eligibility_rule.active_backlogs_allowed ? 'Allowed' : 'Not Allowed'} />
                  <EligibilityWizardDisplay additionalText={inf.eligibility_rule.additional_text} />
                </>
              ) : <Typography variant="body2" color="text.secondary">No eligibility criteria set.</Typography>}

              {(inf.allowed_genders || []).length > 0 && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.6, fontSize: 11, mb: 1, display: 'block' }}>Open to</Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {inf.allowed_genders.map((g: any, idx: number) => {
                      const genderStr = g.gender_code || g.gender || 'unknown';
                      return <Chip key={idx} label={genderStr.charAt(0).toUpperCase() + genderStr.slice(1)} size="small" sx={{ bgcolor: '#f0fdf4', color: '#16a34a', fontWeight: 600, fontSize: 12 }} />;
                    })}
                  </Box>
                </Box>
              )}
            </SectionCard>

            {/* Approval History */}
            <SectionCard title="Activity Timeline" icon={<AccessTimeIcon />}>
              <Box>
                {(inf.approval_history || []).map((event: any, idx: number) => (
                  <Box key={idx} sx={{ display: 'flex', gap: 1.5, mb: idx < (inf.approval_history.length - 1) ? 2.5 : 0, position: 'relative' }}>
                    {idx < (inf.approval_history.length - 1) && <Box sx={{ position: 'absolute', left: 11, top: 24, bottom: -14, width: 2, bgcolor: 'rgba(0,0,0,0.08)' }} />}
                    <Box sx={{ width: 24, height: 24, borderRadius: '50%', bgcolor: (event.new_status || event.action) === 'approved' ? '#dcfce7' : (event.new_status || event.action) === 'rejected' ? '#fee2e2' : '#f8ecec', border: `2px solid ${(event.new_status || event.action) === 'approved' ? '#16a34a' : (event.new_status || event.action) === 'rejected' ? '#dc2626' : '#1d4ed8'}`, flexShrink: 0, zIndex: 1 }} />
                    <Box>
                      <Typography variant="body2" fontWeight={600} fontSize={13} sx={{ textTransform: 'capitalize' }}>{(event.new_status || event.action || '').replace('_', ' ')}</Typography>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {event.actionBy?.name || event.actor_name || `User #${event.action_by_user_id || '?'}`} &nbsp;·&nbsp; {(event.action_at || event.created_at) ? formatIstDateTime(event.action_at || event.created_at) : ''}
                      </Typography>
                      {(event.remarks || event.notes) && <Typography variant="body2" fontSize={12} color="text.secondary" mt={0.2}>{event.remarks || event.notes}</Typography>}
                    </Box>
                  </Box>
                ))}
                {(inf.approval_history || []).length === 0 && (
                   <Typography variant="body2" color="text.secondary">No timeline events yet.</Typography>
                )}
              </Box>
            </SectionCard>
          </Grid>
        </Grid>
      </Box>
    </DashboardLayout>
  );
}
