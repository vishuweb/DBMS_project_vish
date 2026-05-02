'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import {
  Box, Typography, Button, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, TextField, InputAdornment,
  Select, MenuItem, FormControl, InputLabel, IconButton, Tooltip,
  Skeleton, Chip, Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import DownloadIcon from '@mui/icons-material/Download';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import AssignmentIcon from '@mui/icons-material/Assignment';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import GroupsIcon from '@mui/icons-material/Groups';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import JnfStatusChip from '@/components/dashboard/JnfStatusChip';
import api from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { canOpenRecruiterWizard } from '@/lib/recruiterEdit';

const LOCATION_LABEL: Record<string, string> = {
  in_office: 'On-Site',
  remote: 'Remote',
  hybrid: 'Hybrid',
};

const DEPT_COLORS: Record<string, string> = {
  'Core Engineering': '#8A0303',
  'IT / Software': '#8b5cf6',
  'Analytics / Data Science': '#f59e0b',
  Consulting: '#10b981',
  Finance: '#06b6d4',
  Operations: '#ef4444',
  Management: '#ec4899',
  'R&D': '#84cc16',
  Others: '#94a3b8',
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Jnf = Record<string, any>;

export default function JnfsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [jnfs, setJnfs] = useState<Jnf[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState<Jnf | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [duplicatingId, setDuplicatingId] = useState<number | null>(null);
  const [requestChangeTarget, setRequestChangeTarget] = useState<Jnf | null>(null);
  const [requestChangeReason, setRequestChangeReason] = useState('');
  const [requestingChange, setRequestingChange] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (user.role === 'admin') {
      router.replace('/dashboard/admin');
      return;
    }
    const fetchJnfs = async () => {
      setLoading(true);
      try {
        const res = await api.get('/dashboard/jnfs');
        setJnfs(res.data.data ?? res.data ?? []);
      } catch {
        setJnfs([]);
      } finally {
        setLoading(false);
      }
    };
    fetchJnfs();
  }, [router, user]);

  const getCompanyId = (): number | null => {
    return user?.company_id ?? null;
  };

  const confirmDeleteJnf = async () => {
    if (!deleteTarget) return;
    const companyId = getCompanyId();
    if (!companyId) {
      window.alert('Could not determine your company. Please log in again.');
      return;
    }
    setDeleting(true);
    try {
      await api.delete(`/jnfs/${deleteTarget.id}`, { params: { company_id: companyId } });
      setJnfs((prev) => prev.filter((j) => j.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (e: unknown) {
      const ax = e as { response?: { data?: { message?: string; error?: string } } };
      const msg = ax.response?.data?.error || ax.response?.data?.message || 'Could not delete JNF.';
      window.alert(msg);
    } finally {
      setDeleting(false);
    }
  };

  const duplicateJnf = async (source: Jnf) => {
    const companyId = getCompanyId();
    if (!companyId) {
      window.alert('Could not determine your company. Please log in again.');
      return;
    }
    setDuplicatingId(Number(source.id));
    try {
      const res = await api.post(`/jnfs/${source.id}/duplicate`, { company_id: companyId });
      const newId = res.data?.data?.id;
      if (!newId) throw new Error('Draft id missing');
      router.push(`/dashboard/jnfs/new?id=${newId}`);
    } catch (e: unknown) {
      const ax = e as { response?: { data?: { message?: string; error?: string } } };
      const msg = ax.response?.data?.error || ax.response?.data?.message || 'Could not duplicate JNF.';
      window.alert(msg);
    } finally {
      setDuplicatingId(null);
    }
  };

  const submitChangeRequest = async () => {
    if (!requestChangeTarget || !requestChangeReason.trim()) return;
    setRequestingChange(true);
    try {
      const res = await api.post(`/jnfs/${requestChangeTarget.id}/request-changes`, {
        reason: requestChangeReason
      });
      setJnfs((prev) => prev.map((j) => (j.id === requestChangeTarget.id ? res.data.data : j)));
      setRequestChangeTarget(null);
      setRequestChangeReason('');
    } catch (e: unknown) {
      const ax = e as { response?: { data?: { message?: string; error?: string } } };
      const msg = ax.response?.data?.error || ax.response?.data?.message || 'Could not submit change request.';
      window.alert(msg);
    } finally {
      setRequestingChange(false);
    }
  };

  const filtered = jnfs.filter((j) => {
    const matchSearch =
      (j.designation ?? '').toLowerCase().includes(search.toLowerCase()) ||
      (j.jnf_code ?? '').toLowerCase().includes(search.toLowerCase()) ||
      (j.department_function ?? '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || j.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <DashboardLayout>
      <Box sx={{ p: { xs: 2, md: 4 } }}>
        {/* Back */}
        <Button component={Link} href="/dashboard" startIcon={<ArrowBackIcon />} sx={{ color: 'text.secondary', mb: 2 }}>
          Back to Dashboard
        </Button>

        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="h5" fontWeight={800}>My JNF Applications</Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              All your Job Notification Form submissions
            </Typography>
          </Box>
          <Button
            component={Link}
            href="/dashboard/jnfs/new"
            variant="contained"
            startIcon={<AddIcon />}
            sx={{ background: 'linear-gradient(90deg, #7d0000, #4a0000)', borderRadius: '12px', px: 3, fontWeight: 700 }}
          >
            New JNF
          </Button>
        </Box>

        {/* Table Card */}
        <Paper elevation={0} sx={{ borderRadius: '20px', border: '1px solid rgba(0,0,0,0.06)', overflow: 'hidden' }}>
          {/* Filters */}
          <Box sx={{
            px: 3, py: 2.5, display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', flexWrap: 'wrap', gap: 2,
            borderBottom: '1px solid rgba(0,0,0,0.05)', bgcolor: '#fff',
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <AssignmentIcon sx={{ color: '#7d0000', fontSize: 22 }} />
              <Typography variant="h6" fontWeight={700} fontSize={17}>All Applications</Typography>
              <Chip
                label={`${filtered.length} records`}
                size="small"
                sx={{ bgcolor: '#fdf2f2', color: '#1d4ed8', fontWeight: 600, fontSize: 11, height: 22, ml: 0.5 }}
              />
            </Box>
            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
              <TextField
                size="small"
                placeholder="Search designation, code…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px', bgcolor: '#f8fafc', fontSize: 14 }, width: 220 }}
              />
              <FormControl size="small" sx={{ minWidth: 140 }}>
                <InputLabel>Status</InputLabel>
                <Select
                  value={statusFilter}
                  label="Status"
                  onChange={(e) => setStatusFilter(e.target.value)}
                  sx={{ borderRadius: '10px', bgcolor: '#f8fafc', fontSize: 14 }}
                  startAdornment={<FilterListIcon sx={{ fontSize: 16, color: 'text.secondary', mr: 0.5 }} />}
                >
                  <MenuItem value="all">All</MenuItem>
                  <MenuItem value="draft">Draft</MenuItem>
                  <MenuItem value="submitted">Submitted</MenuItem>
                  <MenuItem value="approved">Approved</MenuItem>
                  <MenuItem value="rejected">Rejected</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Box>

          {/* Table */}
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#f8fafc' }}>
                  {['JNF Code', 'Designation & Dept', 'Location', 'Recruits', 'Joining Date', 'Status', 'Submitted', 'Actions'].map((h) => (
                    <TableCell
                      key={h}
                      sx={{ fontWeight: 700, fontSize: 12, color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.5, py: 1.5, whiteSpace: 'nowrap' }}
                    >
                      {h}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {loading
                  ? Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: 8 }).map((_, j) => (
                          <TableCell key={j}><Skeleton height={24} /></TableCell>
                        ))}
                      </TableRow>
                    ))
                  : filtered.length === 0
                  ? (
                      <TableRow>
                        <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
                          <AssignmentIcon sx={{ fontSize: 48, color: '#cbd5e1', mb: 1, display: 'block', mx: 'auto' }} />
                          <Typography color="text.secondary" variant="body2">
                            No JNFs found. Submit your first JNF to get started.
                          </Typography>
                          <Button
                            component={Link} href="/dashboard/jnfs/new"
                            variant="contained" startIcon={<AddIcon />}
                            sx={{ mt: 2, background: 'linear-gradient(90deg,#7d0000,#4a0000)', borderRadius: '10px' }}
                          >
                            Submit New JNF
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  : filtered.map((jnf) => (
                      <TableRow
                        key={jnf.id}
                        sx={{ '&:hover': { bgcolor: '#f8faff' }, transition: 'background 0.15s', '& td': { py: 1.8 } }}
                      >
                        {/* JNF Code */}
                        <TableCell>
                          <Typography variant="body2" fontWeight={700} color="#7d0000" fontFamily="monospace" fontSize={13}>
                            {jnf.jnf_code || '—'}
                          </Typography>
                        </TableCell>

                        {/* Designation */}
                        <TableCell>
                          <Typography variant="body2" fontWeight={600} fontSize={13}>{jnf.designation || (jnf.status === 'draft' ? 'Draft' : '—')}</Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.3 }}>
                            <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: DEPT_COLORS[jnf.department_function] || '#94a3b8' }} />
                            <Typography variant="caption" color="text.secondary" fontSize={11}>{jnf.department_function}</Typography>
                          </Box>
                        </TableCell>

                        {/* Location */}
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <LocationOnIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                            <Box>
                              <Typography variant="body2" fontSize={13} fontWeight={500}>{jnf.location_text || '—'}</Typography>
                              <Typography variant="caption" color="text.secondary" fontSize={11}>{jnf.location_type ? (LOCATION_LABEL[jnf.location_type] || jnf.location_type) : '—'}</Typography>
                            </Box>
                          </Box>
                        </TableCell>

                        {/* Recruits */}
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <GroupsIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                            <Typography variant="body2" fontSize={13}>{jnf.min_recruits ?? '?'} – {jnf.max_recruits ?? '?'}</Typography>
                          </Box>
                        </TableCell>

                        {/* Joining Date */}
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <CalendarMonthIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                            <Typography variant="body2" fontSize={13}>
                              {jnf.joining_date
                                ? new Date(jnf.joining_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                                : '—'}
                            </Typography>
                          </Box>
                        </TableCell>

                        {/* Status */}
                        <TableCell><JnfStatusChip status={jnf.status} /></TableCell>

                        {/* Submitted At */}
                        <TableCell>
                          <Typography variant="body2" fontSize={12} color="text.secondary">
                            {jnf.submitted_at
                              ? new Date(jnf.submitted_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                              : '—'}
                          </Typography>
                        </TableCell>

                        {/* Actions */}
                        <TableCell>
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            {canOpenRecruiterWizard(jnf.status, jnf.recruiter_self_edit_consumed) ? (
                              <Tooltip title={
                                jnf.status === 'reverted'
                                  ? 'Edit & resubmit (CDC requested changes)'
                                  : jnf.status === 'submitted' || jnf.status === 'pending'
                                    ? 'One revision — edit and resubmit'
                                    : 'Continue editing'
                              }>
                                <IconButton
                                  component={Link}
                                  href={`/dashboard/jnfs/new?id=${jnf.id}`}
                                  size="small"
                                  sx={{ bgcolor: '#fffbeb', color: '#b45309', '&:hover': { bgcolor: '#fef3c7' }, borderRadius: '8px' }}
                                >
                                  <EditIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            ) : (
                              <Tooltip title="View Details">
                                <IconButton
                                  component={Link}
                                  href={`/dashboard/jnfs/${jnf.id}`}
                                  size="small"
                                  sx={{ bgcolor: '#fdf2f2', color: '#7d0000', '&:hover': { bgcolor: '#f8ecec' }, borderRadius: '8px' }}
                                >
                                  <VisibilityIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                            {jnf.status === 'approved' && (
                              <Tooltip title="Download PDF">
                                <IconButton
                                  onClick={async () => {
                                      try {
                                        const res = await api.get(`/pdf/jnf/${jnf.id}`, { responseType: 'blob' });
                                        const blob = new Blob([res.data], { type: 'application/pdf' });
                                        const link = document.createElement('a');
                                        link.href = URL.createObjectURL(blob);
                                        link.download = `JNF_${jnf.jnf_code || jnf.id}.pdf`;
                                        link.click();
                                        URL.revokeObjectURL(link.href);
                                      } catch {
                                        alert('Failed to download PDF. Please try again.');
                                      }
                                  }}
                                  size="small"
                                  sx={{ bgcolor: '#ecfdf5', color: '#059669', '&:hover': { bgcolor: '#d1fae5' }, borderRadius: '8px' }}
                                >
                                  <DownloadIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                            {(jnf.status === 'submitted' || jnf.status === 'pending' || jnf.status === 'approved') && !canOpenRecruiterWizard(jnf.status, jnf.recruiter_self_edit_consumed) && (
                              <Tooltip title="Request to Edit">
                                <IconButton
                                  size="small"
                                  onClick={() => setRequestChangeTarget(jnf)}
                                  sx={{ bgcolor: '#fff7ed', color: '#ea580c', '&:hover': { bgcolor: '#ffedd5' }, borderRadius: '8px' }}
                                >
                                  <LockOpenIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                            {jnf.status !== 'draft' && (
                              <Tooltip title="Duplicate as Draft">
                                <span>
                                  <IconButton
                                    size="small"
                                    disabled={duplicatingId === Number(jnf.id)}
                                    onClick={() => { void duplicateJnf(jnf); }}
                                    sx={{ bgcolor: '#eef2ff', color: '#4338ca', '&:hover': { bgcolor: '#e0e7ff' }, borderRadius: '8px' }}
                                  >
                                    <ContentCopyIcon fontSize="small" />
                                  </IconButton>
                                </span>
                              </Tooltip>
                            )}
                            {jnf.status === 'draft' && (
                              <Tooltip title="Delete JNF">
                                <IconButton
                                  size="small"
                                  onClick={() => setDeleteTarget(jnf)}
                                  sx={{ bgcolor: '#fef2f2', color: '#b91c1c', '&:hover': { bgcolor: '#fee2e2' }, borderRadius: '8px' }}
                                >
                                  <DeleteOutlineIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        <Dialog open={!!deleteTarget} onClose={() => !deleting && setDeleteTarget(null)} maxWidth="xs" fullWidth>
          <DialogTitle fontWeight={700}>Delete this JNF?</DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary">
              This permanently removes the JNF and related data. This cannot be undone.
            </Typography>
            {deleteTarget && (
              <Typography variant="body2" sx={{ mt: 2, fontWeight: 600 }}>
                {deleteTarget.jnf_code || `Draft #${deleteTarget.id}`}
                {deleteTarget.designation ? ` · ${deleteTarget.designation}` : ''}
              </Typography>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setDeleteTarget(null)} disabled={deleting} color="inherit">
              Cancel
            </Button>
            <Button onClick={confirmDeleteJnf} disabled={deleting} color="error" variant="contained">
              {deleting ? 'Deleting…' : 'Delete'}
            </Button>
          </DialogActions>
        </Dialog>

        <Dialog open={!!requestChangeTarget} onClose={() => !requestingChange && setRequestChangeTarget(null)} maxWidth="sm" fullWidth>
          <DialogTitle fontWeight={700}>Request JNF Edit</DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" mb={2}>
              This form has been submitted and is locked. Please provide a reason for needing to edit it. The CDC administrators will review your request.
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={4}
              placeholder="Why do you need to edit this form?"
              value={requestChangeReason}
              onChange={(e) => setRequestChangeReason(e.target.value)}
              disabled={requestingChange}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setRequestChangeTarget(null)} disabled={requestingChange} color="inherit">
              Cancel
            </Button>
            <Button 
              onClick={submitChangeRequest} 
              disabled={requestingChange || !requestChangeReason.trim()} 
              color="primary" 
              variant="contained"
            >
              {requestingChange ? 'Submitting…' : 'Submit Request'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </DashboardLayout>
  );
}
