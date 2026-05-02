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
import Link from 'next/link';

import DashboardLayout from '@/components/layout/DashboardLayout';
import InfStatusChip from '@/components/dashboard/InfStatusChip';
import api from '@/lib/api';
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
      <Typography component="span" variant="body2" fontWeight={500} fontSize={13}>{value || '—'}</Typography>
    </Box>
  );
}

export default function AdminInfDetail() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();

  const [inf, setInf] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  // Dialog State
  const [dialogOpen, setDialogOpen] = useState(false);
  const [actionType, setActionType] = useState<'approved' | 'rejected' | 'reverted' | 'approve_change' | 'deny_change' | ''>('');
  const [adminNotes, setAdminNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    if (!id) return;
    const fetchInf = async () => {
      try {
        const res = await api.get(`/infs/${id}`);
        setInf(res.data);
      } catch (err) {
        console.error('Failed to fetch INF', err);
      } finally {
        setLoading(false);
      }
    };
    fetchInf();
  }, [id]);

  const handleOpenDialog = (type: 'approved' | 'rejected' | 'reverted' | 'approve_change' | 'deny_change') => {
    setActionType(type);
    setAdminNotes(inf?.admin_notes || '');
    setRejectionReason(inf?.rejection_reason || '');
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
        const res = await api.put(`/admin/infs/${id}/change-request`, {
          action: payloadAction,
          admin_notes: adminNotes,
        });
        setInf(res.data.data);
      } else {
        const res = await api.put(`/admin/infs/${id}/status`, {
          status: actionType,
          admin_notes: adminNotes,
          rejection_reason: actionType === 'rejected' || actionType === 'reverted' ? rejectionReason : null,
        });
        setInf(res.data.data);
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

  if (!inf) {
    return (
      <DashboardLayout>
        <Box sx={{ p: 4 }}>
          <Typography color="error">INF not found</Typography>
        </Box>
      </DashboardLayout>
    );
  }

  const wizardStipend = (inf.wizard_form_data?.stipend ?? {}) as Record<string, unknown>;

  return (
    <DashboardLayout>
      <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1200, mx: 'auto' }}>
        
        {/* Header Section */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 2 }}>
          <Button
            component={Link}
            href="/dashboard/admin/infs"
            startIcon={<ArrowBackIcon />}
            sx={{ color: 'text.secondary' }}
          >
            Back
          </Button>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h5" fontWeight={800}>
              {inf.designation} <Typography component="span" variant="h5" color="secondary">#{inf.inf_code}</Typography>
            </Typography>
            <Typography color="text.secondary">
              Company: <strong>{inf.company?.company_name}</strong> | Department: {inf.department_function}
            </Typography>
          </Box>
          <Box>
            <InfStatusChip status={inf.status} />
          </Box>
        </Box>

        {/* Global Action Bar */}
        {inf.status === 'change_requested' && (
          <Alert severity="warning" sx={{ mb: 3, borderRadius: '12px' }}>
            <AlertTitle sx={{ fontWeight: 700 }}>Edit Requested by Recruiter</AlertTitle>
            <Typography variant="body2" mb={2}>
              The recruiter is asking for permission to edit this INF.
            </Typography>
            <Paper elevation={0} sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.6)', mb: 2 }}>
              <Typography variant="caption" fontWeight={700} color="text.secondary" textTransform="uppercase">Reason provided:</Typography>
              <Typography variant="body2" mt={0.5}>{inf.change_request_reason || 'No reason provided.'}</Typography>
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
            {inf.status !== 'change_requested' && (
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
                    const res = await api.get(`/admin/audit-logs/export?type=inf&id=${id}`, { responseType: 'blob' });
                    const blob = new Blob([res.data], { type: 'application/json' });
                    const link = document.createElement('a');
                    link.href = URL.createObjectURL(blob);
                    link.download = `Audit_INF_${inf.inf_code || id}.json`;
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
            </SectionCard>

            <SectionCard title="Stipend & PPO Details" icon={<AttachMoneyIcon />}>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
                Currency: {inf.currency_type || 'INR (₹)'}
              </Typography>
              {wizardStipend.pdf_only && wizardStipend.pdf_file ? (
                <Box sx={{ mb: 2, p: 2, borderRadius: '12px', border: '1px dashed rgba(0,0,0,0.12)', bgcolor: '#fdfdfd' }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                    The recruiter attached a PDF with the stipend details instead of filling out the structure.
                  </Typography>
                  <Button
                    variant="outlined"
                    startIcon={<DownloadIcon />}
                    onClick={() => {
                      const link = document.createElement('a');
                      link.href = wizardStipend.pdf_file as string;
                      link.download = (wizardStipend.pdf_filename as string) || `Stipend_Details_${inf.inf_code || id}.pdf`;
                      link.click();
                    }}
                    sx={{ textTransform: 'none', borderRadius: '8px' }}
                  >
                    Download Stipend PDF
                  </Button>
                </Box>
              ) : (
                <>
                  {inf.stipend_monthly && (
                    <Box sx={{ mb: 2, p: 2, bgcolor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '12px' }}>
                      <Typography variant="caption" color="#166534" fontWeight={700}>Base Monthly Stipend</Typography>
                      <Typography variant="h6" color="#15803d" fontWeight={800}>{formatCurrency(inf.stipend_monthly, inf.currency_type)}</Typography>
                    </Box>
                  )}
                  {inf.allowed_programs?.map((ap: any) => (
                    ap.stipend_detail?.monthly_stipend && (
                      <Box key={ap.id} sx={{ mb: 1.5, p: 1.5, borderRadius: '10px', border: '1px solid #e0e7ff', bgcolor: '#fafbff' }}>
                        <Typography variant="body2" fontWeight={700} color="#7d0000" mb={1}>{ap.program_department_map?.display_name || `Program #${ap.id}`}</Typography>
                        <Typography variant="body2" fontWeight={600}>{formatCurrency(ap.stipend_detail.monthly_stipend, inf.currency_type)}</Typography>
                      </Box>
                    )
                  ))}
                </>
              )}
            </SectionCard>

            <SectionCard title="Selection Process" icon={<AssignmentTurnedInIcon />}>
              {(inf.selection_rounds || []).map((round: any, idx: number) => (
                <Box key={round.id} sx={{ display: 'flex', gap: 2, mb: idx < (inf.selection_rounds.length - 1) ? 2 : 0, pb: idx < (inf.selection_rounds.length - 1) ? 2 : 0, borderBottom: idx < (inf.selection_rounds.length - 1) ? '1px solid rgba(0,0,0,0.05)' : 'none' }}>
                  <Box sx={{ width: 36, height: 36, borderRadius: '10px', background: 'linear-gradient(135deg, #7d0000, #4a0000)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 14, flexShrink: 0 }}>
                    {round.round_order}
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2" fontWeight={700} fontSize={14}>{round.round_type}</Typography>
                    <Typography variant="caption" color="text.secondary">{round.mode} · {round.duration_minutes} min</Typography>
                  </Box>
                </Box>
              ))}
            </SectionCard>
          </Grid>
          
          <Grid size={{ xs: 12, lg: 4 }}>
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
            </SectionCard>

            <SectionCard title="Eligibility Criteria" icon={<SchoolIcon />}>
              {inf.eligibility_rule ? (
                <>
                  <InfoRow label="Minimum CGPA" value={inf.eligibility_rule.min_cgpa ? `${inf.eligibility_rule.min_cgpa} / 10` : null} />
                  <InfoRow label="Max Backlogs" value={inf.eligibility_rule.max_backlogs_allowed?.toString()} />
                  <InfoRow label="Active Backlogs" value={inf.eligibility_rule.active_backlogs_allowed ? 'Allowed' : 'Not Allowed'} />
                  <EligibilityWizardDisplay additionalText={inf.eligibility_rule.additional_text} />
                </>
              ) : <Typography variant="body2" color="text.secondary">No eligibility criteria set.</Typography>}
            </SectionCard>

            <Paper sx={{ p: 3, borderRadius: '16px', mb: 3 }} elevation={0}>
              <Typography variant="h6" fontWeight={700} borderBottom="1px solid #eee" pb={1} mb={2}>
                Prior Admin Notes
              </Typography>
              <Typography variant="body2" color={inf.admin_notes ? 'text.primary' : 'text.secondary'} sx={{ whiteSpace: 'pre-wrap', mb: 2 }}>
                {inf.admin_notes || 'No administrative notes.'}
              </Typography>

              {inf.rejection_reason && (
                <Box sx={{ p: 2, bgcolor: '#fef2f2', borderRadius: '8px', border: '1px solid #fca5a5' }}>
                  <Typography variant="subtitle2" color="#dc2626" fontWeight={700}>
                    Last Provided Feedback / Reason
                  </Typography>
                  <Typography variant="body2" color="#b91c1c" sx={{ mt: 1 }}>
                    {inf.rejection_reason}
                  </Typography>
                </Box>
              )}
            </Paper>

            <Paper sx={{ p: 3, borderRadius: '16px' }} elevation={0}>
              <Typography variant="h6" fontWeight={700} borderBottom="1px solid #eee" pb={1} mb={2}>
                Approval History
              </Typography>
              {inf.approvalHistory && inf.approvalHistory.length > 0 ? (
                inf.approvalHistory.map((history: any, idx: number) => (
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
          {actionType === 'approved' && 'Approve INF'}
          {actionType === 'rejected' && 'Reject INF'}
          {actionType === 'reverted' && 'Request Changes (Revert)'}
          {actionType === 'approve_change' && 'Approve Recruiter Edit Request'}
          {actionType === 'deny_change' && 'Deny Recruiter Edit Request'}
        </DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" sx={{ mb: 3 }}>
            {actionType === 'approved' && (
              <>You are about to <strong>approve</strong> this INF submitted by <strong>{inf.company?.company_name || 'the company'}</strong>.</>
            )}
            {actionType === 'rejected' && (
              <>You are about to <strong>reject</strong> this INF submitted by <strong>{inf.company?.company_name || 'the company'}</strong>.</>
            )}
            {actionType === 'reverted' && (
              <>You are about to <strong>request changes</strong> on this INF from <strong>{inf.company?.company_name || 'the company'}</strong>. The feedback below will be emailed to the company so they can revise and resubmit.</>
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
