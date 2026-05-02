'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Box,
  Typography,
  Paper,
  Button,
  Grid,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Chip,
  Avatar,
  Alert,
  AlertTitle,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import ReplayIcon from '@mui/icons-material/Replay';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DownloadIcon from '@mui/icons-material/Download';
import BusinessIcon from '@mui/icons-material/Business';
import WorkIcon from '@mui/icons-material/Work';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import SchoolIcon from '@mui/icons-material/School';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import SecurityIcon from '@mui/icons-material/Security';
import Link from 'next/link';

import DashboardLayout from '@/components/layout/DashboardLayout';
import JnfStatusChip from '@/components/dashboard/JnfStatusChip';
import api from '@/lib/api';
import EligibilityWizardDisplay from '@/components/shared/EligibilityWizardDisplay';

const formatLPA = (val: number | string | null | undefined) => {
  if (val === null || val === undefined || val === '') return '—';
  const n = Number(val);
  if (!Number.isFinite(n)) return '—';
  return `₹${(n / 100000).toFixed(2)} LPA`;
};

const formatMoney = (val: number | string | null | undefined) => {
  if (val === null || val === undefined || val === '') return '—';
  const n = Number(val);
  if (!Number.isFinite(n)) return '—';
  return `₹${n.toLocaleString('en-IN')}`;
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

export default function AdminJnfDetail() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();

  const [jnf, setJnf] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  // Dialog State
  const [dialogOpen, setDialogOpen] = useState(false);
  const [actionType, setActionType] = useState<'approved' | 'rejected' | 'reverted' | 'approve_change' | 'deny_change' | ''>('');
  const [adminNotes, setAdminNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    if (!id) return;
    const fetchJnf = async () => {
      try {
        const res = await api.get(`/jnfs/${id}`);
        setJnf(res.data);
      } catch (err) {
        console.error('Failed to fetch JNF', err);
      } finally {
        setLoading(false);
      }
    };
    fetchJnf();
  }, [id]);

  const handleOpenDialog = (type: 'approved' | 'rejected' | 'reverted' | 'approve_change' | 'deny_change') => {
    setActionType(type);
    setAdminNotes(jnf?.admin_notes || '');
    setRejectionReason(jnf?.rejection_reason || '');
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setActionType('');
  };

  const handleSubmitAction = async () => {
    setUpdating(true);
    try {
      if (actionType === 'approve_change' || actionType === 'deny_change') {
        const payloadAction = actionType === 'approve_change' ? 'approved' : 'denied';
        const res = await api.put(`/admin/jnfs/${id}/change-request`, {
          action: payloadAction,
          admin_notes: adminNotes,
        });
        setJnf(res.data.data);
      } else {
        const res = await api.put(`/admin/jnfs/${id}/status`, {
          status: actionType,
          admin_notes: adminNotes,
          rejection_reason: actionType === 'rejected' || actionType === 'reverted' ? rejectionReason : null,
        });
        setJnf(res.data.data);
      }
      handleCloseDialog();
    } catch (err) {
      console.error('Failed to update status', err);
      alert('Failed to update status. Please try again.');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}>
          <CircularProgress />
        </Box>
      </DashboardLayout>
    );
  }

  if (!jnf) {
    return (
      <DashboardLayout>
        <Box sx={{ p: 4 }}>
          <Typography color="error">JNF not found</Typography>
        </Box>
      </DashboardLayout>
    );
  }

  const wizardSalary = (jnf.wizard_form_data?.salary ?? {}) as Record<string, unknown>;
  const wizardRows = (wizardSalary.rows ?? {}) as Record<string, { ctc?: string; base?: string; takehome?: string }>;
  const hasApiSalary = Array.isArray(jnf.allowed_programs) && jnf.allowed_programs.length > 0;
  const salaryRows = hasApiSalary
    ? (jnf.allowed_programs as any[]).map((ap) => ({
        key: String(ap.id ?? ap.program_department_map?.id ?? ap.program_department_map?.display_name ?? ap.id),
        program: ap.program_department_map?.display_name || `Program #${ap.id}`,
        ctc: formatLPA(ap.salary_detail?.ctc_per_annum),
        base: formatLPA(ap.salary_detail?.base_salary_per_annum),
        monthlyFixed: formatMoney(ap.salary_detail?.monthly_fixed_salary),
        joiningBonus: formatMoney(ap.salary_detail?.one_time_bonus),
        retentionBonus: formatMoney(ap.salary_detail?.retention_bonus),
        esops: formatMoney(ap.salary_detail?.esops),
      }))
    : Object.entries(wizardRows).map(([prog, row]) => ({
        key: prog,
        program: prog === 'all' ? 'All Programs' : prog,
        ctc: formatLPA(row?.ctc),
        base: formatLPA(row?.base),
        monthlyFixed: formatMoney(row?.takehome),
        joiningBonus: '—',
        retentionBonus: '—',
        esops: '—',
      }));

  return (
    <DashboardLayout>
      <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1200, mx: 'auto' }}>
        
        {/* Header Section */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 2 }}>
          <Button
            component={Link}
            href="/dashboard/admin/jnfs"
            startIcon={<ArrowBackIcon />}
            sx={{ color: 'text.secondary' }}
          >
            Back
          </Button>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h5" fontWeight={800}>
              {jnf.designation} <Typography component="span" variant="h5" color="primary">#{jnf.jnf_code}</Typography>
            </Typography>
            <Typography color="text.secondary">
              Company: <strong>{jnf.company?.company_name}</strong> | Department: {jnf.department_function}
            </Typography>
          </Box>
          <Box>
            <JnfStatusChip status={jnf.status} />
          </Box>
        </Box>

        {/* Global Action Bar */}
        {jnf.status === 'change_requested' && (
          <Alert severity="warning" sx={{ mb: 3, borderRadius: '12px' }}>
            <AlertTitle sx={{ fontWeight: 700 }}>Edit Requested by Recruiter</AlertTitle>
            <Typography variant="body2" mb={2}>
              The recruiter is asking for permission to edit this JNF.
            </Typography>
            <Paper elevation={0} sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.6)', mb: 2 }}>
              <Typography variant="caption" fontWeight={700} color="text.secondary" textTransform="uppercase">Reason provided:</Typography>
              <Typography variant="body2" mt={0.5}>{jnf.change_request_reason || 'No reason provided.'}</Typography>
            </Paper>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button variant="contained" color="success" size="small" onClick={() => handleOpenDialog('approve_change')} disableElevation>
                Approve Request (Unlock Form)
              </Button>
              <Button variant="contained" color="error" size="small" onClick={() => handleOpenDialog('deny_change')} disableElevation>
                Deny Request
              </Button>
            </Box>
          </Alert>
        )}

        <Paper
          elevation={0}
          sx={{
            p: 3,
            mb: 4,
            borderRadius: '16px',
            border: '1px solid rgba(0,0,0,0.08)',
            background: 'linear-gradient(to right, #f8fafc, #ffffff)',
          }}
        >
          <Typography variant="h6" fontWeight={700} mb={2}>
            Administrative Actions
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
            {jnf.status !== 'change_requested' && (
              <>
                <Button
                  variant="contained"
                  startIcon={<CheckCircleIcon />}
                  onClick={() => handleOpenDialog('approved')}
                  sx={{ bgcolor: '#16a34a', '&:hover': { bgcolor: '#15803d' }, px: 3 }}
                >
                  Approve Form
                </Button>
                <Button
                  variant="contained"
                  startIcon={<ReplayIcon />}
                  onClick={() => handleOpenDialog('reverted')}
                  sx={{ bgcolor: '#7d0000', '&:hover': { bgcolor: '#1e3a8a' }, px: 3 }}
                >
                  Request Changes
                </Button>
                <Button
                  variant="contained"
                  startIcon={<CancelIcon />}
                  onClick={() => handleOpenDialog('rejected')}
                  sx={{ bgcolor: '#dc2626', '&:hover': { bgcolor: '#b91c1c' }, px: 3 }}
                >
                  Reject Form
                </Button>
              </>
            )}
            <Box sx={{ ml: 'auto', display: 'flex', gap: 1.5 }}>
              <Button
                variant="outlined"
                startIcon={<DownloadIcon />}
                onClick={async () => {
                  try {
                    const res = await api.get(`/pdf/jnf/${id}`, { responseType: 'blob' });
                    const blob = new Blob([res.data], { type: 'application/pdf' });
                    const link = document.createElement('a');
                    link.href = URL.createObjectURL(blob);
                    link.download = `JNF_${jnf.jnf_code || id}.pdf`;
                    link.click();
                    URL.revokeObjectURL(link.href);
                  } catch {
                    alert('Failed to download PDF. Please try again.');
                  }
                }}
                sx={{
                  borderColor: '#059669',
                  color: '#059669',
                  fontWeight: 700,
                  borderRadius: '12px',
                  px: 3,
                  '&:hover': { borderColor: '#047857', bgcolor: '#ecfdf5', color: '#047857' },
                }}
              >
                Download PDF
              </Button>
              <Button
                variant="outlined"
                startIcon={<DownloadIcon />}
                onClick={async () => {
                  try {
                    const res = await api.get(`/admin/audit-logs/export?type=jnf&id=${id}`, { responseType: 'blob' });
                    const blob = new Blob([res.data], { type: 'application/json' });
                    const link = document.createElement('a');
                    link.href = URL.createObjectURL(blob);
                    link.download = `Audit_JNF_${jnf.jnf_code || id}.json`;
                    link.click();
                    URL.revokeObjectURL(link.href);
                  } catch {
                    alert('Failed to download audit log. Please try again.');
                  }
                }}
                sx={{
                  borderColor: '#1e40af',
                  color: '#1e40af',
                  fontWeight: 700,
                  borderRadius: '12px',
                  px: 3,
                  '&:hover': { borderColor: '#1e3a8a', bgcolor: '#eff6ff', color: '#1e3a8a' },
                }}
              >
                Audit Log (JSON)
              </Button>
            </Box>
          </Box>
        </Paper>

        {/* Recruiter-style full details */}
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, lg: 8 }}>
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
            </SectionCard>

            <SectionCard title="Salary Details" icon={<AttachMoneyIcon />}>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
                Currency: {jnf.currency_type || 'INR'}
              </Typography>
              {wizardSalary.pdf_only && wizardSalary.pdf_file ? (
                <Box sx={{ mb: 2, p: 2, borderRadius: '12px', border: '1px dashed rgba(0,0,0,0.12)', bgcolor: '#fdfdfd' }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                    The recruiter attached a PDF with the salary details instead of filling out the structure.
                  </Typography>
                  <Button
                    variant="outlined"
                    startIcon={<DownloadIcon />}
                    onClick={() => {
                      const link = document.createElement('a');
                      link.href = wizardSalary.pdf_file as string;
                      link.download = (wizardSalary.pdf_filename as string) || `Salary_Details_${jnf.jnf_code || id}.pdf`;
                      link.click();
                    }}
                    sx={{ textTransform: 'none', borderRadius: '8px' }}
                  >
                    Download Salary PDF
                  </Button>
                </Box>
              ) : (
                <>
                  {salaryRows.length === 0 && (
                    <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>
                      No salary details have been added for this JNF.
                    </Typography>
                  )}
                  {salaryRows.map((row) => (
                    <Box
                      key={row.key}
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
                        {row.program}
                      </Typography>
                      <Grid container spacing={1.5}>
                        {[
                          { label: 'CTC / Annum', value: row.ctc },
                          { label: 'Base Salary', value: row.base },
                          { label: 'Monthly Fixed', value: row.monthlyFixed },
                          { label: 'Joining Bonus', value: row.joiningBonus },
                          { label: 'Retention Bonus', value: row.retentionBonus },
                          { label: 'ESOPs', value: row.esops },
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
                </>
              )}
            </SectionCard>

            <SectionCard title="Selection Process" icon={<AssignmentTurnedInIcon />}>
              {(jnf.selection_rounds || []).map((round: any, idx: number) => (
                <Box key={round.id} sx={{ display: 'flex', gap: 2, mb: idx < (jnf.selection_rounds.length - 1) ? 2 : 0, pb: idx < (jnf.selection_rounds.length - 1) ? 2 : 0, borderBottom: idx < (jnf.selection_rounds.length - 1) ? '1px solid rgba(0,0,0,0.05)' : 'none' }}>
                  <Box sx={{ width: 36, height: 36, borderRadius: '10px', background: 'linear-gradient(135deg, #7d0000, #4a0000)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 14, flexShrink: 0 }}>
                    {round.round_order}
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2" fontWeight={700} fontSize={14}>{round.round_type}</Typography>
                    <Typography variant="caption" color="text.secondary">{round.mode} · {round.duration_minutes} min</Typography>
                    {round.description && <Typography variant="body2" color="text.secondary" fontSize={13} mt={0.3}>{round.description}</Typography>}
                  </Box>
                </Box>
              ))}
            </SectionCard>
          </Grid>
          
          <Grid size={{ xs: 12, lg: 4 }}>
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
            </SectionCard>

            <SectionCard title="Eligibility Criteria" icon={<SchoolIcon />}>
              {jnf.eligibility_rule ? (
                <>
                  <InfoRow label="Minimum CGPA" value={jnf.eligibility_rule.min_cgpa ? `${jnf.eligibility_rule.min_cgpa} / 10` : null} />
                  <InfoRow label="Max Backlogs" value={jnf.eligibility_rule.max_backlogs_allowed?.toString()} />
                  <InfoRow label="Active Backlogs" value={jnf.eligibility_rule.active_backlogs_allowed ? 'Allowed' : 'Not Allowed'} />
                  <EligibilityWizardDisplay additionalText={jnf.eligibility_rule.additional_text} />
                </>
              ) : <Typography variant="body2" color="text.secondary">No eligibility criteria set.</Typography>}
            </SectionCard>

            <SectionCard title="Bond Information" icon={<SecurityIcon />}>
              {jnf.bond_required ? (
                <>
                  <InfoRow label="Bond Required" value="Yes" />
                  <InfoRow label="Duration" value={jnf.bond_duration_months ? `${jnf.bond_duration_months} months` : null} />
                </>
              ) : (
                <Typography variant="body2" color="text.secondary">No bond required</Typography>
              )}
            </SectionCard>

            <Paper sx={{ p: 3, borderRadius: '16px', mb: 3 }} elevation={0}>
              <Typography variant="h6" fontWeight={700} borderBottom="1px solid #eee" pb={1} mb={2}>
                Prior Admin Notes
              </Typography>
              <Typography variant="body2" color={jnf.admin_notes ? 'text.primary' : 'text.secondary'} sx={{ whiteSpace: 'pre-wrap', mb: 2 }}>
                {jnf.admin_notes || 'No administrative notes.'}
              </Typography>

              {jnf.rejection_reason && (
                <Box sx={{ p: 2, bgcolor: '#fef2f2', borderRadius: '8px', border: '1px solid #fca5a5' }}>
                  <Typography variant="subtitle2" color="#dc2626" fontWeight={700}>
                    Last Provided Feedback / Reason
                  </Typography>
                  <Typography variant="body2" color="#b91c1c" sx={{ mt: 1 }}>
                    {jnf.rejection_reason}
                  </Typography>
                </Box>
              )}
            </Paper>

            <Paper sx={{ p: 3, borderRadius: '16px' }} elevation={0}>
              <Typography variant="h6" fontWeight={700} borderBottom="1px solid #eee" pb={1} mb={2}>
                Approval History
              </Typography>
              {jnf.approvalHistory && jnf.approvalHistory.length > 0 ? (
                jnf.approvalHistory.map((history: any, idx: number) => (
                  <Box key={idx} sx={{ mb: 2 }}>
                    <Typography variant="body2" fontWeight={600}>
                      {history.old_status} &rarr; {history.new_status}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" display="block">
                      {new Date(history.action_at).toLocaleString()}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                      {history.remarks}
                    </Typography>
                  </Box>
                ))
              ) : (
                <Typography variant="body2" color="text.secondary">No history found.</Typography>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Box>

      {/* Action Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {actionType === 'approved' && 'Approve JNF'}
          {actionType === 'rejected' && 'Reject JNF'}
          {actionType === 'reverted' && 'Request Changes (Revert)'}
          {actionType === 'approve_change' && 'Approve Recruiter Edit Request'}
          {actionType === 'deny_change' && 'Deny Recruiter Edit Request'}
        </DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" sx={{ mb: 3 }}>
            {actionType === 'approved' && (
              <>You are about to <strong>approve</strong> this JNF submitted by <strong>{jnf.company?.company_name || 'the company'}</strong>.</>
            )}
            {actionType === 'rejected' && (
              <>You are about to <strong>reject</strong> this JNF submitted by <strong>{jnf.company?.company_name || 'the company'}</strong>.</>
            )}
            {actionType === 'reverted' && (
              <>You are about to <strong>request changes</strong> on this JNF from <strong>{jnf.company?.company_name || 'the company'}</strong>. The feedback below will be emailed to the company so they can revise and resubmit.</>
            )}
            {actionType === 'approve_change' && (
              <>You are approving the recruiter&apos;s request to edit this form. The form will be unlocked for editing by the recruiter.</>
            )}
            {actionType === 'deny_change' && (
              <>You are denying the recruiter&apos;s request to edit this form. The form will remain in its previous status and locked.</>
            )}
          </Typography>

          {(actionType === 'rejected' || actionType === 'reverted') && (
            <TextField
              fullWidth
              multiline
              rows={3}
              label={actionType === 'reverted' ? "Changes Requested / Feedback" : "Rejection Reason"}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              sx={{ mb: 3 }}
              required
            />
          )}

          <TextField
            fullWidth
            multiline
            rows={2}
            label="Internal Admin Notes (Optional)"
            placeholder="Only visible to admins"
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={handleCloseDialog} color="inherit">Cancel</Button>
          <Button 
            onClick={handleSubmitAction} 
            disabled={updating || ((actionType === 'rejected' || actionType === 'reverted') && !rejectionReason.trim())}
            variant="contained" 
            color={actionType === 'approved' ? 'success' : actionType === 'rejected' ? 'error' : 'primary'}
          >
            {updating ? 'Updating...' : 'Confirm Action'}
          </Button>
        </DialogActions>
      </Dialog>

    </DashboardLayout>
  );
}
