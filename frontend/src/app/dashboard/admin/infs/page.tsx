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
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import EditIcon from '@mui/icons-material/Edit';

import DashboardLayout from '@/components/layout/DashboardLayout';
import InfStatusChip from '@/components/dashboard/InfStatusChip';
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

export default function AdminInfsList() {
  const [infs, setInfs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await api.get('/admin/infs');
        setInfs(res.data.data || []);
      } catch (err) {
        console.error('Failed to fetch admin INFs', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filtered = infs.filter((j) => {
    const matchSearch =
      (j.designation ?? '').toLowerCase().includes(search.toLowerCase()) ||
      (j.inf_code ?? '').toLowerCase().includes(search.toLowerCase()) ||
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
              All INF Applications
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              Manage and review Internship Notification Forms from all companies.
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
              <TrendingUpIcon sx={{ color: '#ec4899', fontSize: 22 }} />
              <Typography variant="h6" fontWeight={700} fontSize={17}>
                INFs Directory
              </Typography>
              <Chip
                label={`${filtered.length} records`}
                size="small"
                sx={{ bgcolor: '#fce7f3', color: '#db2777', fontWeight: 600, fontSize: 11, height: 22, ml: 0.5 }}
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
                  {['Company', 'INF Code', 'Role & Dept', 'Location', 'Duration', 'Start Date', 'Status', 'Submitted', 'Actions'].map((h) => (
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
                            No INFs found matching your criteria.
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )
                  : filtered.map((inf) => (
                      <TableRow
                        key={inf.id}
                        sx={{
                          '&:hover': { bgcolor: '#f8faff' },
                          transition: 'background 0.15s',
                          '& td': { py: 1.8 },
                        }}
                      >
                        <TableCell>
                          <Typography variant="body2" fontWeight={700} fontSize={13}>
                            {inf.company?.company_name || 'Unknown Company'}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2" fontWeight={700} color="#db2777" fontFamily="monospace" fontSize={13}>
                            {inf.inf_code || '—'}
                          </Typography>
                          <Chip label={inf.internship_type || 'Summer'} size="small" sx={{ height: 16, fontSize: 9, mt: 0.5 }} />
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2" fontWeight={600} fontSize={13}>
                            {inf.designation || (inf.status === 'draft' ? 'Draft' : '—')}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.3 }}>
                            <Box
                              sx={{
                                width: 7,
                                height: 7,
                                borderRadius: '50%',
                                bgcolor: DEPT_COLORS[inf.department_function] || '#94a3b8',
                              }}
                            />
                            <Typography variant="caption" color="text.secondary" fontSize={11}>
                              {inf.department_function || '—'}
                            </Typography>
                          </Box>
                        </TableCell>

                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <LocationOnIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                            <Box>
                              <Typography variant="body2" fontSize={13} fontWeight={500}>
                                {inf.location_text || '—'}
                              </Typography>
                              <Typography variant="caption" color="text.secondary" fontSize={11}>
                                {LOCATION_LABEL[inf.location_type] || inf.location_type || '—'}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2" fontSize={13}>
                            {inf.duration_weeks ? `${inf.duration_weeks} Weeks` : '—'}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <CalendarMonthIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                            <Typography variant="body2" fontSize={13}>
                              {inf.start_date
                                ? new Date(inf.start_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                                : '—'}
                            </Typography>
                          </Box>
                        </TableCell>

                        <TableCell>
                          <InfStatusChip status={inf.status} />
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2" fontSize={12} color="text.secondary">
                            {inf.submitted_at
                              ? new Date(inf.submitted_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                              : '—'}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            <Tooltip title="Review INF">
                              <IconButton
                                component={Link}
                                href={`/dashboard/admin/infs/${inf.id}`}
                                size="small"
                                sx={{
                                  bgcolor: '#fce7f3',
                                  color: '#db2777',
                                  '&:hover': { bgcolor: '#fbcfe8' },
                                  borderRadius: '8px',
                                }}
                              >
                                <VisibilityIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Edit INF">
                              <IconButton
                                component={Link}
                                href={`/dashboard/infs/new?id=${inf.id}`}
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
                            {inf.status !== 'draft' && (
                              <Tooltip title="Download PDF">
                                <IconButton
                                  onClick={async () => {
                                      try {
                                        const res = await api.get(`/pdf/inf/${inf.id}`, { responseType: 'blob' });
                                        const blob = new Blob([res.data], { type: 'application/pdf' });
                                        const link = document.createElement('a');
                                        link.href = URL.createObjectURL(blob);
                                        link.download = `INF_${inf.inf_code || inf.id}.pdf`;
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
