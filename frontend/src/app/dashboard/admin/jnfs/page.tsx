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
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Tooltip,
  Skeleton,
  Chip,
} from '@mui/material';
import Link from 'next/link';
import AssignmentIcon from '@mui/icons-material/Assignment';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DownloadIcon from '@mui/icons-material/Download';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import GroupsIcon from '@mui/icons-material/Groups';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import EditIcon from '@mui/icons-material/Edit';

import DashboardLayout from '@/components/layout/DashboardLayout';
import JnfStatusChip from '@/components/dashboard/JnfStatusChip';
import api from '@/lib/api';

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

export default function AdminJnfsList() {
  const [jnfs, setJnfs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await api.get('/admin/jnfs');
        setJnfs(res.data.data || []);
      } catch (err) {
        console.error('Failed to fetch admin JNFs', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filtered = jnfs.filter((j) => {
    const matchSearch =
      (j.designation ?? '').toLowerCase().includes(search.toLowerCase()) ||
      (j.jnf_code ?? '').toLowerCase().includes(search.toLowerCase()) ||
      (j.company?.company_name ?? '').toLowerCase().includes(search.toLowerCase()) ||
      (j.department_function ?? '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || j.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <DashboardLayout>
      <Box sx={{ p: { xs: 2, md: 4 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4, flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="h5" fontWeight={800} color="text.primary">
              All JNF Applications
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              Manage and review Job Notification Forms from all companies.
            </Typography>
          </Box>
        </Box>

        <Paper
          elevation={0}
          sx={{
            borderRadius: '20px',
            border: '1px solid rgba(0,0,0,0.06)',
            overflow: 'hidden',
          }}
        >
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
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TrendingUpIcon sx={{ color: '#7d0000', fontSize: 22 }} />
              <Typography variant="h6" fontWeight={700} fontSize={17}>
                JNFs Directory
              </Typography>
              <Chip
                label={`${filtered.length} records`}
                size="small"
                sx={{ bgcolor: '#fdf2f2', color: '#1d4ed8', fontWeight: 600, fontSize: 11, height: 22, ml: 0.5 }}
              />
            </Box>

            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
              <TextField
                size="small"
                placeholder="Search company, code…"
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
                  width: 260,
                }}
              />
              <FormControl size="small" sx={{ minWidth: 140 }}>
                <InputLabel>Status</InputLabel>
                <Select
                  value={statusFilter}
                  label="Status"
                  onChange={(e) => setStatusFilter(e.target.value)}
                  sx={{ borderRadius: '10px', bgcolor: '#f8fafc', fontSize: 14 }}
                >
                  <MenuItem value="all">All Statuses</MenuItem>
                  <MenuItem value="draft">Draft</MenuItem>
                  <MenuItem value="submitted">Submitted</MenuItem>
                  <MenuItem value="change_requested">Change Requested</MenuItem>
                  <MenuItem value="approved">Approved</MenuItem>
                  <MenuItem value="rejected">Rejected</MenuItem>
                  <MenuItem value="reverted">Reverted</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#f8fafc' }}>
                  {['Company', 'JNF Code', 'Designation & Dept', 'Location', 'Recruits', 'Joining Date', 'Status', 'Submitted', 'Actions'].map((h) => (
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
                        {Array.from({ length: 9 }).map((_, j) => (
                          <TableCell key={j}><Skeleton height={24} /></TableCell>
                        ))}
                      </TableRow>
                    ))
                  : filtered.length === 0
                  ? (
                      <TableRow>
                        <TableCell colSpan={9} align="center" sx={{ py: 6 }}>
                          <AssignmentIcon sx={{ fontSize: 48, color: '#cbd5e1', mb: 1, display: 'block', mx: 'auto' }} />
                          <Typography color="text.secondary" variant="body2">
                            No JNFs found matching your criteria.
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )
                  : filtered.map((jnf) => (
                      <TableRow
                        key={jnf.id}
                        sx={{
                          '&:hover': { bgcolor: '#f8faff' },
                          transition: 'background 0.15s',
                          '& td': { py: 1.8 },
                        }}
                      >
                        {/* Company Name */}
                        <TableCell>
                          <Typography variant="body2" fontWeight={700} fontSize={13}>
                            {jnf.company?.company_name || 'Unknown Company'}
                          </Typography>
                        </TableCell>

                        {/* JNF Code */}
                        <TableCell>
                          <Typography variant="body2" fontWeight={700} color="#7d0000" fontFamily="monospace" fontSize={13}>
                            {jnf.jnf_code || '—'}
                          </Typography>
                        </TableCell>

                        {/* Designation */}
                        <TableCell>
                          <Typography variant="body2" fontWeight={600} fontSize={13}>
                            {jnf.designation || (jnf.status === 'draft' ? 'Draft' : '—')}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.3 }}>
                            <Box
                              sx={{
                                width: 7,
                                height: 7,
                                borderRadius: '50%',
                                bgcolor: DEPT_COLORS[jnf.department_function] || '#94a3b8',
                              }}
                            />
                            <Typography variant="caption" color="text.secondary" fontSize={11}>
                              {jnf.department_function || '—'}
                            </Typography>
                          </Box>
                        </TableCell>

                        {/* Location */}
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <LocationOnIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                            <Box>
                              <Typography variant="body2" fontSize={13} fontWeight={500}>
                                {jnf.location_text || '—'}
                              </Typography>
                              <Typography variant="caption" color="text.secondary" fontSize={11}>
                                {jnf.location_type ? (LOCATION_LABEL[jnf.location_type] || jnf.location_type) : '—'}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>

                        {/* Recruits */}
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <GroupsIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                            <Typography variant="body2" fontSize={13}>
                              {jnf.min_recruits ?? '?'} – {jnf.max_recruits ?? '?'}
                            </Typography>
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
                        <TableCell>
                          <JnfStatusChip status={jnf.status} />
                        </TableCell>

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
                            <Tooltip title="Review JNF">
                              <IconButton
                                component={Link}
                                href={`/dashboard/admin/jnfs/${jnf.id}`}
                                size="small"
                                sx={{
                                  bgcolor: '#fdf2f2',
                                  color: '#7d0000',
                                  '&:hover': { bgcolor: '#f8ecec' },
                                  borderRadius: '8px',
                                }}
                              >
                                <VisibilityIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Edit JNF">
                              <IconButton
                                component={Link}
                                href={`/dashboard/jnfs/new?id=${jnf.id}`}
                                size="small"
                                sx={{
                                  bgcolor: '#fffbeb',
                                  color: '#b45309',
                                  '&:hover': { bgcolor: '#fef3c7' },
                                  borderRadius: '8px',
                                }}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            {jnf.status !== 'draft' && (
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
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Box>
    </DashboardLayout>
  );
}
