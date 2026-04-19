'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Box,
  Typography,
  Paper,
  Button,
  Divider,
  Grid,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import ReplayIcon from '@mui/icons-material/Replay';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DownloadIcon from '@mui/icons-material/Download';
import Link from 'next/link';

import DashboardLayout from '@/components/layout/DashboardLayout';
import JnfStatusChip from '@/components/dashboard/JnfStatusChip';
import api from '@/lib/api';

export default function AdminJnfDetail() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();

  const [jnf, setJnf] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  // Dialog State
  const [dialogOpen, setDialogOpen] = useState(false);
  const [actionType, setActionType] = useState<'approved' | 'rejected' | 'reverted' | ''>('');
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

  const handleOpenDialog = (type: 'approved' | 'rejected' | 'reverted') => {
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
      const res = await api.put(`/admin/jnfs/${id}/status`, {
        status: actionType,
        admin_notes: adminNotes,
        rejection_reason: actionType === 'rejected' || actionType === 'reverted' ? rejectionReason : null,
      });
      setJnf(res.data.data);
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
            <Box sx={{ ml: 'auto' }}>
              <Button
                variant="outlined"
                startIcon={<DownloadIcon />}
                onClick={() => {
                  const url = `${process.env.NEXT_PUBLIC_API_URL}/pdf/jnf/${id}`;
                  window.open(url, '_blank');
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
            </Box>
          </Box>
        </Paper>

        {/* Form Details Readonly Display */}
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Paper sx={{ p: 3, borderRadius: '16px', mb: 3 }} elevation={0}>
              <Typography variant="h6" fontWeight={700} borderBottom="1px solid #eee" pb={1} mb={2}>
                Job Description
              </Typography>
              <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                {jnf.job_description || 'No description provided.'}
              </Typography>
              
              <Divider sx={{ my: 3 }} />

              <Typography variant="h6" fontWeight={700} borderBottom="1px solid #eee" pb={1} mb={2}>
                Location & Requirements
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary" display="block">Location Type</Typography>
                  <Typography variant="body1">{jnf.location_type}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary" display="block">Location Text</Typography>
                  <Typography variant="body1">{jnf.location_text}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary" display="block">Vacancies / Recruits</Typography>
                  <Typography variant="body1">{jnf.min_recruits} - {jnf.max_recruits}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary" display="block">Joining Date</Typography>
                  <Typography variant="body1">
                    {jnf.joining_date ? new Date(jnf.joining_date).toLocaleDateString() : 'N/A'}
                  </Typography>
                </Grid>
              </Grid>
            </Paper>
          </Grid>
          
          <Grid size={{ xs: 12, md: 4 }}>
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
