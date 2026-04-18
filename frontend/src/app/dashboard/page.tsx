'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Paper,
  Button,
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
  Avatar,
  Chip,
} from '@mui/material';
import Link from 'next/link';
import AssignmentIcon from '@mui/icons-material/Assignment';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import CancelIcon from '@mui/icons-material/Cancel';
import EditNoteIcon from '@mui/icons-material/EditNote';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DownloadIcon from '@mui/icons-material/Download';
import FilterListIcon from '@mui/icons-material/FilterList';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import GroupsIcon from '@mui/icons-material/Groups';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';

import DashboardLayout from '@/components/layout/DashboardLayout';
import StatCard from '@/components/dashboard/StatCard';
import JnfStatusChip from '@/components/dashboard/JnfStatusChip';
import api from '@/lib/api';

// ─── Mock data fallback ──────────────────────────────────────────────────────
const MOCK_STATS = { total: 8, draft: 2, submitted: 3, approved: 2, rejected: 1 };

const MOCK_JNFS = [
  {
    id: 1,
    jnf_code: 'JNF-2024-001',
    designation: 'Software Engineer',
    department_function: 'Engineering',
    recruitment_cycle: '2024-25',
    location_type: 'hybrid',
    location_text: 'Bangalore / Remote',
    min_recruits: 5,
    max_recruits: 10,
    joining_date: '2024-07-01',
    status: 'approved',
    submitted_at: '2024-03-10T10:00:00Z',
    company: { company_name: 'TechCorp Solutions', industry: 'IT Services' },
  },
  {
    id: 2,
    jnf_code: 'JNF-2024-002',
    designation: 'Data Analyst',
    department_function: 'Analytics',
    recruitment_cycle: '2024-25',
    location_type: 'in_office',
    location_text: 'Mumbai',
    min_recruits: 2,
    max_recruits: 5,
    joining_date: '2024-08-01',
    status: 'submitted',
    submitted_at: '2024-03-15T10:00:00Z',
    company: { company_name: 'TechCorp Solutions', industry: 'IT Services' },
  },
  {
    id: 3,
    jnf_code: 'JNF-2024-003',
    designation: 'Product Manager',
    department_function: 'Product',
    recruitment_cycle: '2024-25',
    location_type: 'hybrid',
    location_text: 'Hyderabad',
    min_recruits: 1,
    max_recruits: 3,
    joining_date: '2024-09-01',
    status: 'submitted',
    submitted_at: '2024-03-18T10:00:00Z',
    company: { company_name: 'TechCorp Solutions', industry: 'IT Services' },
  },
  {
    id: 4,
    jnf_code: 'JNF-2024-004',
    designation: 'Mechanical Engineer',
    department_function: 'R&D',
    recruitment_cycle: '2024-25',
    location_type: 'in_office',
    location_text: 'Pune',
    min_recruits: 3,
    max_recruits: 7,
    joining_date: '2024-07-15',
    status: 'rejected',
    submitted_at: '2024-03-05T10:00:00Z',
    company: { company_name: 'TechCorp Solutions', industry: 'IT Services' },
  },
  {
    id: 5,
    jnf_code: 'JNF-2024-005',
    designation: 'Finance Analyst',
    department_function: 'Finance',
    recruitment_cycle: '2024-25',
    location_type: 'in_office',
    location_text: 'Delhi',
    min_recruits: 1,
    max_recruits: 2,
    joining_date: null,
    status: 'draft',
    submitted_at: null,
    company: { company_name: 'TechCorp Solutions', industry: 'IT Services' },
  },
  {
    id: 6,
    jnf_code: 'JNF-2024-006',
    designation: 'Operations Lead',
    department_function: 'Operations',
    recruitment_cycle: '2024-25',
    location_type: 'remote',
    location_text: 'Remote',
    min_recruits: 2,
    max_recruits: 4,
    joining_date: '2024-10-01',
    status: 'approved',
    submitted_at: '2024-03-01T10:00:00Z',
    company: { company_name: 'TechCorp Solutions', industry: 'IT Services' },
  },
  {
    id: 7,
    jnf_code: 'JNF-2024-007',
    designation: 'HR Business Partner',
    department_function: 'Human Resources',
    recruitment_cycle: '2024-25',
    location_type: 'in_office',
    location_text: 'Chennai',
    min_recruits: 1,
    max_recruits: 1,
    joining_date: '2024-08-15',
    status: 'submitted',
    submitted_at: '2024-03-20T10:00:00Z',
    company: { company_name: 'TechCorp Solutions', industry: 'IT Services' },
  },
  {
    id: 8,
    jnf_code: 'JNF-2024-008',
    designation: 'Civil Engineer',
    department_function: 'Infrastructure',
    recruitment_cycle: '2024-25',
    location_type: 'in_office',
    location_text: 'Kolkata',
    min_recruits: 3,
    max_recruits: 6,
    joining_date: null,
    status: 'draft',
    submitted_at: null,
    company: { company_name: 'TechCorp Solutions', industry: 'IT Services' },
  },
];
// ─────────────────────────────────────────────────────────────────────────────

type Jnf = (typeof MOCK_JNFS)[0];

const LOCATION_LABEL: Record<string, string> = {
  in_office: 'On-Site',
  remote: 'Remote',
  hybrid: 'Hybrid',
};

const DEPT_COLORS: Record<string, string> = {
  Engineering: '#8A0303',
  Analytics: '#8b5cf6',
  Product: '#f59e0b',
  'R&D': '#10b981',
  Finance: '#06b6d4',
  Operations: '#ef4444',
  'Human Resources': '#ec4899',
  Infrastructure: '#84cc16',
};

export default function DashboardPage() {
  const [stats, setStats] = useState(MOCK_STATS);
  const [jnfs, setJnfs] = useState<Jnf[]>(MOCK_JNFS);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [user, setUser] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      const u = JSON.parse(localStorage.getItem('user') || '{}');
      setUser(u);
    } catch {}

    const companyId = (() => {
      try { return JSON.parse(localStorage.getItem('user') || '{}')?.company_id; } catch { return null; }
    })();

    const fetchData = async () => {
      setLoading(true);
      try {
        const [statsRes, jnfsRes] = await Promise.all([
          api.get('/dashboard/stats', companyId ? { params: { company_id: companyId } } : {}),
          api.get('/dashboard/jnfs', companyId ? { params: { company_id: companyId } } : {}),
        ]);
        setStats(statsRes.data);
        setJnfs(jnfsRes.data.data || []);
      } catch {
        // fallback to mock data — already set above
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filtered = jnfs.filter((j) => {
    const matchSearch =
      j.designation.toLowerCase().includes(search.toLowerCase()) ||
      j.jnf_code.toLowerCase().includes(search.toLowerCase()) ||
      j.department_function.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || j.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  })();

  return (
    <DashboardLayout>
      <Box sx={{ p: { xs: 2, md: 4 } }}>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4, flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="h5" fontWeight={800} color="text.primary">
              {greeting}, {user?.name?.split(' ')[0] || 'Recruiter'} 👋
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              Here&apos;s an overview of your Job Notification Forms
            </Typography>
          </Box>
          <Button
            component={Link}
            href="/dashboard/jnfs/new"
            variant="contained"
            startIcon={<AddIcon />}
            sx={{
              background: 'linear-gradient(90deg, #7d0000, #4a0000)',
              borderRadius: '12px',
              px: 3,
              py: 1.2,
              fontWeight: 700,
              fontSize: 14,
              boxShadow: '0 4px 14px rgba(30,64,175,0.3)',
              '&:hover': { background: 'linear-gradient(90deg, #1d3fa0, #1d4ed8)', boxShadow: '0 6px 20px rgba(30,64,175,0.4)' },
            }}
          >
            Submit New JNF
          </Button>
        </Box>

        {/* Stat Cards */}
        <Grid container spacing={2.5} sx={{ mb: 4 }}>
          {[
            {
              label: 'Total JNFs',
              value: stats.total,
              icon: <AssignmentIcon fontSize="inherit" />,
              color: '#6366f1',
              bgGradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            },
            {
              label: 'Approved',
              value: stats.approved,
              icon: <CheckCircleIcon fontSize="inherit" />,
              color: '#16a34a',
              bgGradient: 'linear-gradient(135deg, #16a34a, #22c55e)',
            },
            {
              label: 'Under Review',
              value: stats.submitted,
              icon: <HourglassEmptyIcon fontSize="inherit" />,
              color: '#d97706',
              bgGradient: 'linear-gradient(135deg, #d97706, #f59e0b)',
            },
            {
              label: 'Rejected',
              value: stats.rejected,
              icon: <CancelIcon fontSize="inherit" />,
              color: '#dc2626',
              bgGradient: 'linear-gradient(135deg, #dc2626, #ef4444)',
            },
            {
              label: 'Drafts',
              value: stats.draft,
              icon: <EditNoteIcon fontSize="inherit" />,
              color: '#64748b',
              bgGradient: 'linear-gradient(135deg, #64748b, #94a3b8)',
            },
          ].map((card) => (
            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 'auto' }} key={card.label} sx={{ flex: 1, minWidth: 160 }}>
              <StatCard {...card} loading={loading} />
            </Grid>
          ))}
        </Grid>

        {/* JNF Table */}
        <Paper
          elevation={0}
          sx={{
            borderRadius: '20px',
            border: '1px solid rgba(0,0,0,0.06)',
            overflow: 'hidden',
          }}
        >
          {/* Table Header */}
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
                All JNF Applications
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
                sx={{
                  '& .MuiOutlinedInput-root': { borderRadius: '10px', bgcolor: '#f8fafc', fontSize: 14 },
                  width: 220,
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
                        <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                          <AssignmentIcon sx={{ fontSize: 48, color: '#cbd5e1', mb: 1, display: 'block', mx: 'auto' }} />
                          <Typography color="text.secondary" variant="body2">
                            No JNFs found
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
                        {/* JNF Code */}
                        <TableCell>
                          <Typography variant="body2" fontWeight={700} color="#7d0000" fontFamily="monospace" fontSize={13}>
                            {jnf.jnf_code}
                          </Typography>
                        </TableCell>

                        {/* Designation */}
                        <TableCell>
                          <Typography variant="body2" fontWeight={600} fontSize={13}>
                            {jnf.designation}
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
                              {jnf.department_function}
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
                                {LOCATION_LABEL[jnf.location_type] || jnf.location_type}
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
                            <Tooltip title="View Details">
                              <IconButton
                                component={Link}
                                href={`/dashboard/jnfs/${jnf.id}`}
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
                            {jnf.status !== 'draft' && (
                              <Tooltip title="Download PDF">
                                <IconButton
                                  onClick={() => {
                                    const url = `${process.env.NEXT_PUBLIC_API_URL}/pdf/jnf/${jnf.id}`;
                                    window.open(url, '_blank');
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
