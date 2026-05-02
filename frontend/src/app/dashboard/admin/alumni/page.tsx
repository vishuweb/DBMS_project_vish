'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  InputAdornment,
  Chip,
  Skeleton,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import VisibilityIcon from '@mui/icons-material/Visibility';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import FilterListIcon from '@mui/icons-material/FilterList';
import DownloadIcon from '@mui/icons-material/Download';
import DashboardLayout from '@/components/layout/DashboardLayout';
import api from '@/lib/api';

// ─── Types ────────────────────────────────────────────────────────────────────

type AlumniApplication = {
  id: number;
  email: string;
  full_name: string;
  phone_number: string;
  year_of_completion: number;
  programme: string;
  programme_other?: string;
  department: string;
  department_other?: string;
  branch: string;
  branch_other?: string;
  current_job: string;
  organisation: string;
  areas_of_interest: string;
  linkedin_url: string;
  general_comments?: string;
  status: string;
  created_at: string;
};

// ─── Detail row helper ────────────────────────────────────────────────────────

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <Box sx={{ display: 'flex', gap: 2, py: 1, borderBottom: '1px solid #f1f5f9' }}>
      <Typography
        variant="body2"
        sx={{ minWidth: 180, color: '#64748b', fontWeight: 600, fontSize: 12 }}
      >
        {label}
      </Typography>
      <Typography variant="body2" component="div" sx={{ color: '#1e293b', wordBreak: 'break-word', display: 'flex', alignItems: 'center' }}>
        {value || '—'}
      </Typography>
    </Box>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function AdminAlumniPage() {
  const [applications, setApplications] = useState<AlumniApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState<AlumniApplication | null>(null);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const fetchApplications = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/alumni/applications', {
          params: { per_page: 200 },
        });
        const list: AlumniApplication[] = data.data ?? data;
        setApplications(list);
        setTotal(data.total ?? list.length);
      } catch (err) {
        console.error('Failed to fetch alumni applications:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, []);

  const filtered = applications.filter((a) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      a.full_name.toLowerCase().includes(q) ||
      a.email.toLowerCase().includes(q) ||
      a.organisation.toLowerCase().includes(q) ||
      a.current_job.toLowerCase().includes(q) ||
      a.department.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'all' || a.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <DashboardLayout>
      <Box sx={{ p: { xs: 2, md: 4 } }}>
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            mb: 4,
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <PeopleAltIcon sx={{ color: '#fff', fontSize: 18 }} />
              </Box>
              <Typography variant="h5" fontWeight={800} color="text.primary">
                Alumni Applications
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" ml={6}>
              All mentorship applications submitted by IIT (ISM) alumni
            </Typography>
          </Box>

          {/* Summary chip */}
          <Chip
            label={`${total} total application${total !== 1 ? 's' : ''}`}
            sx={{
              bgcolor: '#f3e8ff',
              color: '#7c3aed',
              fontWeight: 700,
              fontSize: 13,
              height: 32,
              px: 1,
            }}
          />
        </Box>

        {/* Table card */}
        <Paper
          elevation={0}
          sx={{
            borderRadius: '20px',
            border: '1px solid rgba(0,0,0,0.06)',
            overflow: 'hidden',
          }}
        >
          {/* Toolbar */}
          <Box
            sx={{
              px: 3,
              py: 2.5,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 2,
              borderBottom: '1px solid rgba(0,0,0,0.05)',
              bgcolor: '#fff',
            }}
          >
            <Typography variant="h6" fontWeight={700} fontSize={16}>
              All Submitted Applications
              <Chip
                label={`${filtered.length} records`}
                size="small"
                sx={{
                  ml: 1.5,
                  bgcolor: '#f3e8ff',
                  color: '#7c3aed',
                  fontWeight: 600,
                  fontSize: 11,
                  height: 22,
                }}
              />
            </Typography>

            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
              <TextField
                size="small"
                placeholder="Search name, email, org…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': { borderRadius: '10px', bgcolor: '#f8fafc', fontSize: 14 },
                  width: 230,
                }}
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
                  <MenuItem value="submitted">Submitted</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Box>

          {/* Table */}
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#f8fafc' }}>
                  {['#', 'Name & Email', 'Programme / Dept', 'Organisation', 'LinkedIn', 'Applied On', 'Status', 'View'].map(
                    (h) => (
                      <TableCell
                        key={h}
                        sx={{
                          fontWeight: 700,
                          fontSize: 11,
                          color: '#64748b',
                          textTransform: 'uppercase',
                          letterSpacing: 0.5,
                          py: 1.5,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {h}
                      </TableCell>
                    )
                  )}
                </TableRow>
              </TableHead>
              <TableBody>
                {loading
                  ? Array.from({ length: 6 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: 8 }).map((_, j) => (
                          <TableCell key={j}>
                            <Skeleton height={22} />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  : filtered.length === 0
                  ? (
                      <TableRow>
                        <TableCell colSpan={8} align="center" sx={{ py: 7 }}>
                          <PeopleAltIcon sx={{ fontSize: 48, color: '#e2e8f0', mb: 1, display: 'block', mx: 'auto' }} />
                          <Typography color="text.secondary" variant="body2">
                            No alumni applications found
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )
                  : filtered.map((app, idx) => (
                      <TableRow
                        key={app.id}
                        sx={{
                          '&:hover': { bgcolor: '#faf5ff' },
                          transition: 'background 0.15s',
                          '& td': { py: 1.8 },
                        }}
                      >
                        {/* # */}
                        <TableCell>
                          <Typography variant="body2" fontWeight={700} color="#94a3b8" fontFamily="monospace" fontSize={12}>
                            {idx + 1}
                          </Typography>
                        </TableCell>

                        {/* Name & Email */}
                        <TableCell>
                          <Typography variant="body2" fontWeight={700} fontSize={13}>
                            {app.full_name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" fontSize={11}>
                            {app.email}
                          </Typography>
                        </TableCell>

                        {/* Programme / Dept */}
                        <TableCell>
                          <Typography variant="body2" fontWeight={500} fontSize={12} noWrap sx={{ maxWidth: 180 }}>
                            {app.programme === 'Other' ? app.programme_other : app.programme}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" fontSize={11} noWrap sx={{ maxWidth: 180 }}>
                            {app.department === 'Other' ? app.department_other : app.department}
                          </Typography>
                        </TableCell>

                        {/* Organisation */}
                        <TableCell>
                          <Typography variant="body2" fontSize={13} fontWeight={500}>
                            {app.organisation}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" fontSize={11}>
                            {app.current_job}
                          </Typography>
                        </TableCell>

                        {/* LinkedIn */}
                        <TableCell>
                          <Tooltip title="Open LinkedIn profile">
                            <IconButton
                              component="a"
                              href={app.linkedin_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              size="small"
                              sx={{
                                bgcolor: '#fdf2f2',
                                color: '#0a66c2',
                                '&:hover': { bgcolor: '#f8ecec' },
                                borderRadius: '8px',
                              }}
                            >
                              <LinkedInIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>

                        {/* Applied On */}
                        <TableCell>
                          <Typography variant="body2" fontSize={12} color="text.secondary">
                            {new Date(app.created_at).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </Typography>
                        </TableCell>

                        {/* Status */}
                        <TableCell>
                          <Chip
                            label={app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                            size="small"
                            sx={{
                              bgcolor: '#f0fdf4',
                              color: '#16a34a',
                              fontWeight: 600,
                              fontSize: 11,
                              height: 22,
                              borderRadius: '6px',
                            }}
                          />
                        </TableCell>

                        {/* View */}
                        <TableCell>
                          <Tooltip title="View full application">
                            <IconButton
                              size="small"
                              onClick={() => setSelected(app)}
                              sx={{
                                bgcolor: '#f3e8ff',
                                color: '#7c3aed',
                                '&:hover': { bgcolor: '#ede9fe' },
                                borderRadius: '8px',
                              }}
                            >
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Box>

      {/* Detail Dialog */}
      <Dialog
        open={!!selected}
        onClose={() => setSelected(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: '20px' } }}
      >
        {selected && (
          <>
            <DialogTitle
              sx={{
                background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
                color: '#fff',
                fontWeight: 800,
                fontSize: 17,
                pb: 2,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <PeopleAltIcon sx={{ fontSize: 22 }} />
                {selected.full_name}
              </Box>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)', display: 'block', mt: 0.3 }}>
                Alumni Mentorship Application
              </Typography>
            </DialogTitle>

            <DialogContent sx={{ px: 3, pt: 2.5, pb: 1 }}>
              <Typography
                variant="overline"
                sx={{ color: '#7c3aed', fontWeight: 700, fontSize: 11, letterSpacing: 1 }}
              >
                Personal Information
              </Typography>
              <Box sx={{ mb: 2.5, mt: 0.5 }}>
                <DetailRow label="Email" value={selected.email} />
                <DetailRow label="Phone Number" value={selected.phone_number} />
              </Box>

              <Divider sx={{ mb: 2 }} />
              <Typography
                variant="overline"
                sx={{ color: '#7c3aed', fontWeight: 700, fontSize: 11, letterSpacing: 1 }}
              >
                Academic Details
              </Typography>
              <Box sx={{ mb: 2.5, mt: 0.5 }}>
                <DetailRow label="Year of Completion" value={selected.year_of_completion} />
                <DetailRow
                  label="Programme"
                  value={selected.programme === 'Other' ? selected.programme_other : selected.programme}
                />
                <DetailRow
                  label="Department"
                  value={selected.department === 'Other' ? selected.department_other : selected.department}
                />
                <DetailRow
                  label="Branch / Specialisation"
                  value={selected.branch === 'Other' ? selected.branch_other : selected.branch}
                />
              </Box>

              <Divider sx={{ mb: 2 }} />
              <Typography
                variant="overline"
                sx={{ color: '#7c3aed', fontWeight: 700, fontSize: 11, letterSpacing: 1 }}
              >
                Professional Details
              </Typography>
              <Box sx={{ mb: 2.5, mt: 0.5 }}>
                <DetailRow label="Current Job / Designation" value={selected.current_job} />
                <DetailRow label="Organisation / Company" value={selected.organisation} />
                <DetailRow
                  label="LinkedIn Profile"
                  value={
                    <a href={selected.linkedin_url} target="_blank" rel="noopener noreferrer"
                      style={{ color: '#0a66c2', wordBreak: 'break-all' }}>
                      {selected.linkedin_url}
                    </a>
                  }
                />
              </Box>

              <Divider sx={{ mb: 2 }} />
              <Typography
                variant="overline"
                sx={{ color: '#7c3aed', fontWeight: 700, fontSize: 11, letterSpacing: 1 }}
              >
                Mentorship Details
              </Typography>
              <Box sx={{ mb: 2, mt: 0.5 }}>
                <DetailRow label="Areas of Interest" value={selected.areas_of_interest} />
                {selected.general_comments && (
                  <DetailRow label="General Comments" value={selected.general_comments} />
                )}
              </Box>

              <Divider sx={{ mb: 2 }} />
              <Box sx={{ pb: 1 }}>
                <DetailRow
                  label="Submitted On"
                  value={new Date(selected.created_at).toLocaleString('en-IN', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                />
                <DetailRow label="Status" value={
                  <Chip
                    label={selected.status.charAt(0).toUpperCase() + selected.status.slice(1)}
                    size="small"
                    sx={{ bgcolor: '#f0fdf4', color: '#16a34a', fontWeight: 600, fontSize: 11, height: 22, borderRadius: '6px' }}
                  />
                } />
              </Box>
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 3, pt: 1, gap: 1 }}>
              <Button
                startIcon={<DownloadIcon />}
                variant="contained"
                onClick={async () => {
                  try {
                    const res = await api.get(`/pdf/alumni/${selected.id}`, { responseType: 'blob' });
                    const blob = new Blob([res.data], { type: 'application/pdf' });
                    const link = document.createElement('a');
                    link.href = URL.createObjectURL(blob);
                    link.download = `ALUMNI_${selected.id}.pdf`;
                    link.click();
                    URL.revokeObjectURL(link.href);
                  } catch {
                    alert('Failed to download PDF. Please try again.');
                  }
                }}
                sx={{
                  bgcolor: '#7c3aed',
                  '&:hover': { bgcolor: '#6d28d9' },
                  borderRadius: '8px',
                  textTransform: 'none',
                  fontWeight: 600,
                }}
              >
                Download PDF
              </Button>
              <Button
                onClick={() => setSelected(null)}
                variant="outlined"
                sx={{ borderRadius: '10px', fontWeight: 600, borderColor: '#e2e8f0', color: '#64748b' }}
              >
                Close
              </Button>
              <Button
                component="a"
                href={selected.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                variant="contained"
                startIcon={<LinkedInIcon />}
                sx={{
                  borderRadius: '10px',
                  fontWeight: 700,
                  background: '#0a66c2',
                  '&:hover': { background: '#0958a8' },
                }}
              >
                View LinkedIn
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </DashboardLayout>
  );
}
