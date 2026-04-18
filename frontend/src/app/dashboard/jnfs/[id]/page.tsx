'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Paper,
  Chip,
  Divider,
  Button,
  Skeleton,
  Avatar,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DownloadIcon from '@mui/icons-material/Download';
import BusinessIcon from '@mui/icons-material/Business';
import WorkIcon from '@mui/icons-material/Work';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import PeopleIcon from '@mui/icons-material/People';
import SchoolIcon from '@mui/icons-material/School';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import SecurityIcon from '@mui/icons-material/Security';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import Link from 'next/link';
import DashboardLayout from '@/components/layout/DashboardLayout';
import JnfStatusChip from '@/components/dashboard/JnfStatusChip';
import api from '@/lib/api';

// Mock fallback for a single JNF
const MOCK_JNF = {
  id: 1,
  jnf_code: 'JNF-2024-001',
  designation: 'Software Engineer',
  department_function: 'Engineering',
  recruitment_cycle: '2024-25',
  job_description: 'We are looking for a talented Software Engineer to join our growing team. You will work on distributed systems, backend services, and APIs that power our core product.',
  responsibilities: '- Design and develop high-quality software solutions\n- Collaborate with cross-functional teams\n- Participate in code reviews and technical discussions\n- Mentor junior developers',
  skills_required: 'Python, Java, React, Node.js, SQL, REST APIs, Microservices, Docker',
  location_type: 'hybrid',
  location_text: 'Bangalore / Remote',
  min_recruits: 5,
  max_recruits: 10,
  joining_date: '2024-07-01',
  currency_type: 'INR',
  bond_required: false,
  bond_duration_months: null,
  bond_details: null,
  additional_details: 'Accommodation assistance available for outstation candidates.',
  status: 'approved',
  submitted_at: '2024-03-10T10:00:00Z',
  approved_at: '2024-03-18T14:30:00Z',
  rejection_reason: null,
  admin_notes: 'Strong application. Fast-tracked for approval.',
  company: {
    id: 1,
    company_name: 'TechCorp Solutions',
    industry: 'IT Services',
    website: 'https://techcorp.example.com',
    city: 'Bangalore',
    country: 'India',
    about_company: 'TechCorp Solutions is a leading IT services company with 10,000+ employees globally.',
  },
  eligibility_rule: {
    min_cgpa: 7.5,
    max_backlogs_allowed: 0,
    active_backlogs_allowed: false,
    min_class_10_percent: 75,
    min_class_12_percent: 75,
    additional_text: 'Only candidates with no active backlogs will be considered.',
  },
  allowed_genders: [{ gender: 'male' }, { gender: 'female' }],
  allowed_programs: [
    {
      id: 1,
      program_department_map: { display_name: 'B.Tech - Computer Science' },
      salary_detail: { ctc_per_annum: 1800000, base_salary_per_annum: 1200000, one_time_bonus: 150000 },
    },
    {
      id: 2,
      program_department_map: { display_name: 'B.Tech - Electronics' },
      salary_detail: { ctc_per_annum: 1600000, base_salary_per_annum: 1100000, one_time_bonus: 100000 },
    },
    {
      id: 3,
      program_department_map: { display_name: 'M.Tech - Computer Science' },
      salary_detail: { ctc_per_annum: 2200000, base_salary_per_annum: 1500000, one_time_bonus: 200000 },
    },
  ],
  selection_rounds: [
    { id: 1, round_order: 1, round_type: 'Online Test', mode: 'online', description: 'Aptitude + Coding Test', duration_minutes: 90, is_elimination_round: true },
    { id: 2, round_order: 2, round_type: 'Technical Interview', mode: 'virtual', description: 'Data Structures, System Design', duration_minutes: 60, is_elimination_round: true },
    { id: 3, round_order: 3, round_type: 'HR Interview', mode: 'virtual', description: 'Cultural fit and experience', duration_minutes: 30, is_elimination_round: false },
  ],
  approval_history: [
    { id: 1, action: 'submitted', actor_name: 'Company User', notes: 'JNF submitted for review', created_at: '2024-03-10T10:00:00Z' },
    { id: 2, action: 'under_review', actor_name: 'Admin', notes: 'Application under review by placement cell', created_at: '2024-03-12T09:00:00Z' },
    { id: 3, action: 'approved', actor_name: 'Dr. Placement Admin', notes: 'Strong application. Fast-tracked for approval.', created_at: '2024-03-18T14:30:00Z' },
  ],
};

const formatLPA = (val: number | null) => {
  if (!val) return '—';
  return `₹${(val / 100000).toFixed(2)} LPA`;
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
      <Typography component="span" variant="body2" fontWeight={500} fontSize={13} sx={{ display: 'flex', alignItems: 'center' }}>{value || '—'}</Typography>
    </Box>
  );
}

export default function JnfDetailPage({ params }: { params: any }) {
  // Safe unwrapping that works in both raw object (Next 14) and Promise (Next 15)
  const resolvedParams = params instanceof Promise ? params : Promise.resolve(params);
  const [id, setId] = useState<string | null>(null);
  const [jnf, setJnf] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    resolvedParams.then((p) => {
      setId(p.id);
    });
  }, [params]);

  useEffect(() => {
    if (!id) return;
    const fetchJnf = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/jnfs/${id}`);
        setJnf(res.data);
      } catch {
        setJnf(MOCK_JNF);
      } finally {
        setLoading(false);
      }
    };
    fetchJnf();
  }, [id]);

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

  if (!jnf) return null;

  return (
    <DashboardLayout>
      <Box sx={{ p: { xs: 2, md: 4 } }}>
        {/* Back button + header */}
        <Box sx={{ mb: 3 }}>
          <Button
            component={Link}
            href="/dashboard"
            startIcon={<ArrowBackIcon />}
            sx={{ color: 'text.secondary', mb: 2, fontWeight: 500, fontSize: 13 }}
          >
            Back to Dashboard
          </Button>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
                <Typography variant="h5" fontWeight={800}>{jnf.designation}</Typography>
                <JnfStatusChip status={jnf.status} />
              </Box>
              <Typography variant="body2" color="text.secondary">
                {jnf.jnf_code} &nbsp;·&nbsp; {jnf.department_function} &nbsp;·&nbsp; Cycle: {jnf.recruitment_cycle}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
              {jnf.status !== 'draft' && (
                <Button
                  variant="contained"
                  startIcon={<DownloadIcon />}
                  onClick={() => {
                    const url = `${process.env.NEXT_PUBLIC_API_URL}/pdf/jnf/${id}`;
                    window.open(url, '_blank');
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
              <Box
                sx={{
                  px: 3,
                  py: 1.5,
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #1f0101, #4a0000)',
                  color: '#fff',
                  textAlign: 'center',
                }}
              >
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', display: 'block', fontSize: 10, letterSpacing: 1 }}>
                  SUBMITTED
                </Typography>
                <Typography variant="body2" fontWeight={700} fontSize={13}>
                  {jnf.submitted_at
                    ? new Date(jnf.submitted_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                    : 'Not submitted'}
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>

        <Grid container spacing={3}>
          {/* Left column */}
          <Grid size={{ xs: 12, lg: 8 }}>
            {/* Job Details */}
            <SectionCard title="Job Details" icon={<WorkIcon />}>
              <InfoRow label="Designation" value={jnf.designation} />
              <InfoRow label="Department / Function" value={jnf.department_function} />
              <InfoRow label="Recruitment Cycle" value={jnf.recruitment_cycle} />
              <InfoRow
                label="Location"
                value={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <LocationOnIcon sx={{ fontSize: 14 }} />
                    {jnf.location_text} ({jnf.location_type?.replace('_', ' ')})
                  </Box>
                }
              />
              <InfoRow
                label="Joining Date"
                value={
                  jnf.joining_date
                    ? new Date(jnf.joining_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })
                    : null
                }
              />
              <InfoRow label="Recruits Expected" value={`${jnf.min_recruits ?? '—'} – ${jnf.max_recruits ?? '—'}`} />

              {jnf.job_description && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.6, fontSize: 11 }}>
                    Job Description
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 0.5, whiteSpace: 'pre-wrap', lineHeight: 1.7, color: 'text.secondary' }}>
                    {jnf.job_description}
                  </Typography>
                </Box>
              )}

              {jnf.responsibilities && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.6, fontSize: 11 }}>
                    Responsibilities
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 0.5, whiteSpace: 'pre-wrap', lineHeight: 1.7, color: 'text.secondary' }}>
                    {jnf.responsibilities}
                  </Typography>
                </Box>
              )}

              {jnf.skills_required && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.6, fontSize: 11, mb: 1, display: 'block' }}>
                    Skills Required
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8 }}>
                    {jnf.skills_required.split(',').map((s: string) => (
                      <Chip
                        key={s.trim()}
                        label={s.trim()}
                        size="small"
                        sx={{ bgcolor: '#fdf2f2', color: '#1d4ed8', fontWeight: 500, fontSize: 12, borderRadius: '6px' }}
                      />
                    ))}
                  </Box>
                </Box>
              )}
            </SectionCard>

            {/* Salary Details */}
            <SectionCard title="Salary Details" icon={<AttachMoneyIcon />}>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
                Currency: {jnf.currency_type || 'INR'}
              </Typography>
              {(jnf.allowed_programs || []).length === 0 && (
                <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>
                  No salary details have been added for this JNF.
                </Typography>
              )}
              {(jnf.allowed_programs || []).map((ap: any) => (
                <Box
                  key={ap.id}
                  sx={{
                    mb: 2,
                    p: 2,
                    borderRadius: '12px',
                    border: '1px solid rgba(30,64,175,0.12)',
                    bgcolor: '#fafbff',
                    '&:last-child': { mb: 0 },
                  }}
                >
                  <Typography variant="body2" fontWeight={700} color="#7d0000" mb={1.5}>
                    {ap.program_department_map?.display_name || `Program #${ap.id}`}
                  </Typography>
                  <Grid container spacing={1.5}>
                    {[
                      { label: 'CTC / Annum', value: formatLPA(ap.salary_detail?.ctc_per_annum) },
                      { label: 'Base Salary', value: formatLPA(ap.salary_detail?.base_salary_per_annum) },
                      { label: 'Monthly Fixed', value: ap.salary_detail?.monthly_fixed_salary ? `₹${ap.salary_detail.monthly_fixed_salary.toLocaleString()}` : '—' },
                      { label: 'Joining Bonus', value: ap.salary_detail?.one_time_bonus ? `₹${ap.salary_detail.one_time_bonus.toLocaleString()}` : '—' },
                      { label: 'Retention Bonus', value: ap.salary_detail?.retention_bonus ? `₹${ap.salary_detail.retention_bonus.toLocaleString()}` : '—' },
                      { label: 'ESOPs', value: ap.salary_detail?.esops ? `₹${ap.salary_detail.esops.toLocaleString()}` : '—' },
                    ].map(({ label, value }) => (
                      <Grid size={{ xs: 6, sm: 4 }} key={label}>
                        <Box sx={{ p: 1.5, bgcolor: '#fff', borderRadius: '8px', border: '1px solid rgba(0,0,0,0.05)' }}>
                          <Typography variant="caption" color="text.secondary" sx={{ fontSize: 10, letterSpacing: 0.5, textTransform: 'uppercase' }}>{label}</Typography>
                          <Typography variant="body2" fontWeight={700} fontSize={14} mt={0.3}>{value}</Typography>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              ))}
            </SectionCard>

            {/* Selection Rounds */}
            <SectionCard title="Selection Process" icon={<AssignmentTurnedInIcon />}>
              {(jnf.selection_rounds || []).map((round: any, idx: number) => (
                <Box
                  key={round.id}
                  sx={{
                    display: 'flex',
                    gap: 2,
                    mb: idx < (jnf.selection_rounds.length - 1) ? 2 : 0,
                    pb: idx < (jnf.selection_rounds.length - 1) ? 2 : 0,
                    borderBottom: idx < (jnf.selection_rounds.length - 1) ? '1px solid rgba(0,0,0,0.05)' : 'none',
                  }}
                >
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '10px',
                      background: 'linear-gradient(135deg, #7d0000, #4a0000)',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: 14,
                      flexShrink: 0,
                    }}
                  >
                    {round.round_order}
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.3 }}>
                      <Typography variant="body2" fontWeight={700} fontSize={14}>{round.round_type}</Typography>
                      {round.is_elimination_round && (
                        <Chip label="Elimination" size="small" sx={{ bgcolor: '#fee2e2', color: '#dc2626', fontSize: 10, height: 18, fontWeight: 600 }} />
                      )}
                    </Box>
                    <Typography variant="caption" color="text.secondary">
                      {round.mode} &nbsp;·&nbsp; {round.duration_minutes} min
                    </Typography>
                    {round.description && (
                      <Typography variant="body2" color="text.secondary" fontSize={13} mt={0.3}>
                        {round.description}
                      </Typography>
                    )}
                  </Box>
                </Box>
              ))}
            </SectionCard>
          </Grid>

          {/* Right column */}
          <Grid size={{ xs: 12, lg: 4 }}>
            {/* Company Info */}
            <SectionCard title="Company" icon={<BusinessIcon />}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <Avatar sx={{ bgcolor: '#7d0000', width: 44, height: 44, fontSize: 18, fontWeight: 700 }}>
                  {(jnf.company?.company_name || 'C').charAt(0)}
                </Avatar>
                <Box>
                  <Typography variant="body2" fontWeight={700}>{jnf.company?.company_name}</Typography>
                  <Typography variant="caption" color="text.secondary">{jnf.company?.industry}</Typography>
                </Box>
              </Box>
              <InfoRow label="City" value={jnf.company?.city} />
              <InfoRow label="Country" value={jnf.company?.country} />
              {jnf.company?.website && (
                <InfoRow
                  label="Website"
                  value={
                    <a href={jnf.company.website} target="_blank" rel="noreferrer" style={{ color: '#7d0000' }}>
                      {jnf.company.website.replace('https://', '')}
                    </a>
                  }
                />
              )}
              {jnf.company?.about_company && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.6, fontSize: 11, mb: 0.5, display: 'block' }}>
                    About
                  </Typography>
                  <Typography variant="body2" color="text.secondary" fontSize={13} lineHeight={1.6}>
                    {jnf.company.about_company}
                  </Typography>
                </Box>
              )}
            </SectionCard>

            {/* Eligibility */}
            <SectionCard title="Eligibility Criteria" icon={<SchoolIcon />}>
              {jnf.eligibility_rule ? (
                <>
                  <InfoRow label="Minimum CGPA" value={jnf.eligibility_rule.min_cgpa ? `${jnf.eligibility_rule.min_cgpa} / 10` : null} />
                  <InfoRow label="Max Backlogs" value={jnf.eligibility_rule.max_backlogs_allowed?.toString()} />
                  <InfoRow label="Active Backlogs" value={jnf.eligibility_rule.active_backlogs_allowed ? 'Allowed' : 'Not Allowed'} />
                  <InfoRow label="Min 10th %" value={jnf.eligibility_rule.min_class_10_percent ? `${jnf.eligibility_rule.min_class_10_percent}%` : null} />
                  <InfoRow label="Min 12th %" value={jnf.eligibility_rule.min_class_12_percent ? `${jnf.eligibility_rule.min_class_12_percent}%` : null} />
                  {jnf.eligibility_rule.additional_text && (
                    <Box sx={{ mt: 2, p: 1.5, bgcolor: '#fefce8', borderRadius: '8px', border: '1px solid #fde68a' }}>
                      <Typography variant="body2" fontSize={12} color="#92400e">
                        {jnf.eligibility_rule.additional_text}
                      </Typography>
                    </Box>
                  )}
                </>
              ) : <Typography variant="body2" color="text.secondary">No eligibility criteria set.</Typography>}

              {(jnf.allowed_genders || []).length > 0 && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.6, fontSize: 11, mb: 1, display: 'block' }}>
                    Open to
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    {jnf.allowed_genders.map((g: any, idx: number) => {
                      const genderStr = g.gender_code || g.gender || 'unknown';
                      return (
                        <Chip
                          key={idx}
                          label={genderStr.charAt(0).toUpperCase() + genderStr.slice(1)}
                          size="small"
                          sx={{ bgcolor: '#f0fdf4', color: '#16a34a', fontWeight: 600, fontSize: 12 }}
                        />
                      );
                    })}
                  </Box>
                </Box>
              )}
            </SectionCard>

            {/* Bond */}
            <SectionCard title="Bond Information" icon={<SecurityIcon />}>
              {jnf.bond_required ? (
                <>
                  <InfoRow label="Bond Required" value="Yes" />
                  <InfoRow label="Duration" value={jnf.bond_duration_months ? `${jnf.bond_duration_months} months` : null} />
                  {jnf.bond_details && (
                    <Box sx={{ mt: 1.5 }}>
                      <Typography variant="body2" color="text.secondary" fontSize={13}>{jnf.bond_details}</Typography>
                    </Box>
                  )}
                </>
              ) : (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CheckCircleIcon sx={{ color: '#16a34a', fontSize: 20 }} />
                  <Typography variant="body2" color="text.secondary">No bond required</Typography>
                </Box>
              )}
            </SectionCard>

            {/* Approval History */}
            <SectionCard title="Activity Timeline" icon={<CalendarMonthIcon />}>
              <Box>
                {(jnf.approval_history || []).map((event: any, idx: number) => (
                  <Box key={idx} sx={{ display: 'flex', gap: 1.5, mb: idx < (jnf.approval_history.length - 1) ? 2.5 : 0, position: 'relative' }}>
                    {/* Line */}
                    {idx < (jnf.approval_history.length - 1) && (
                      <Box sx={{ position: 'absolute', left: 11, top: 24, bottom: -14, width: 2, bgcolor: 'rgba(0,0,0,0.08)' }} />
                    )}
                    <Box
                      sx={{
                        width: 24,
                        height: 24,
                        borderRadius: '50%',
                        bgcolor: (event.new_status || event.action) === 'approved' ? '#dcfce7' : (event.new_status || event.action) === 'rejected' ? '#fee2e2' : '#f8ecec',
                        border: `2px solid ${(event.new_status || event.action) === 'approved' ? '#16a34a' : (event.new_status || event.action) === 'rejected' ? '#dc2626' : '#1d4ed8'}`,
                        flexShrink: 0,
                        zIndex: 1,
                      }}
                    />
                    <Box>
                      <Typography variant="body2" fontWeight={600} fontSize={13} sx={{ textTransform: 'capitalize' }}>
                        {(event.new_status || event.action || '').replace('_', ' ')}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {event.actionBy?.name || event.actor_name || `User #${event.action_by_user_id || '?'}`} &nbsp;·&nbsp;{' '}
                        {(event.action_at || event.created_at) ? new Date(event.action_at || event.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : ''}
                      </Typography>
                      {(event.remarks || event.notes) && (
                        <Typography variant="body2" fontSize={12} color="text.secondary" mt={0.2}>
                          {event.remarks || event.notes}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                ))}
              </Box>
            </SectionCard>
          </Grid>
        </Grid>
      </Box>
    </DashboardLayout>
  );
}
