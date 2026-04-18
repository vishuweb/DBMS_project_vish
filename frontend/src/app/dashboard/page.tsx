'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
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
  Chip,
  Stack,
} from '@mui/material';
import Link from 'next/link';
import AssignmentIcon from '@mui/icons-material/Assignment';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DownloadIcon from '@mui/icons-material/Download';
import FilterListIcon from '@mui/icons-material/FilterList';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import GroupsIcon from '@mui/icons-material/Groups';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';

import DashboardLayout from '@/components/layout/DashboardLayout';
import JnfStatusChip from '@/components/dashboard/JnfStatusChip';
import api from '@/lib/api';

// ─── Mock Data Fallbacks ─────────────────────────────────────────────────────

const MOCK_JNFS = [
  { id: 1, code: 'JNF-2024-001', designation: 'Software Engineer', department_function: 'Engineering', location_type: 'hybrid', location_text: 'Bangalore / Remote', min_recruits: 5, max_recruits: 10, joining_date: '2024-07-01', status: 'approved', submitted_at: '2024-03-10T10:00:00Z' },
  { id: 2, code: 'JNF-2024-002', designation: 'Data Analyst', department_function: 'Analytics', location_type: 'in_office', location_text: 'Mumbai', min_recruits: 2, max_recruits: 5, joining_date: '2024-08-01', status: 'submitted', submitted_at: '2024-03-15T10:00:00Z' },
  { id: 3, code: 'JNF-2024-003', designation: 'Product Manager', department_function: 'Product', location_type: 'hybrid', location_text: 'Hyderabad', min_recruits: 1, max_recruits: 3, joining_date: '2024-09-01', status: 'submitted', submitted_at: '2024-03-18T10:00:00Z' },
  { id: 4, code: 'JNF-2024-004', designation: 'Mechanical Engineer', department_function: 'R&D', location_type: 'in_office', location_text: 'Pune', min_recruits: 3, max_recruits: 7, joining_date: '2024-07-15', status: 'rejected', submitted_at: '2024-03-05T10:00:00Z' },
  { id: 5, code: 'JNF-2024-005', designation: 'Finance Analyst', department_function: 'Finance', location_type: 'in_office', location_text: 'Delhi', min_recruits: 1, max_recruits: 2, joining_date: null, status: 'draft', submitted_at: null },
];

const MOCK_INFS = [
  { id: 1, code: 'INF-2024-001', designation: 'Software Eng Intern', department_function: 'Engineering', location_type: 'remote', location_text: 'Remote', min_recruits: 10, max_recruits: 15, joining_date: '2024-05-15', status: 'approved', submitted_at: '2024-02-20T10:00:00Z' },
  { id: 2, code: 'INF-2024-002', designation: 'Marketing Intern', department_function: 'Operations', location_type: 'hybrid', location_text: 'Bangalore', min_recruits: 2, max_recruits: 4, joining_date: '2024-06-01', status: 'submitted', submitted_at: '2024-03-01T10:00:00Z' },
  { id: 3, code: 'INF-2024-003', designation: 'Research Intern', department_function: 'R&D', location_type: 'in_office', location_text: 'Pune', min_recruits: 1, max_recruits: 3, joining_date: '2024-05-20', status: 'draft', submitted_at: null },
];

// ─────────────────────────────────────────────────────────────────────────────

const LOCATION_LABEL: Record<string, string> = {
  in_office: 'On-Site',
  remote: 'Remote',
  hybrid: 'Hybrid',
};

const DEPT_COLORS: Record<string, string> = {
  Engineering: '#8A0303', Analytics: '#8b5cf6', Product: '#f59e0b',
  'R&D': '#10b981', Finance: '#06b6d4', Operations: '#ef4444',
  'Human Resources': '#ec4899', Infrastructure: '#84cc16',
};

// ─── Reusable Table Component ────────────────────────────────────────────────

function FormTable({ title, data, typeCode, loading }: { title: string, data: any[], typeCode: 'jnf' | 'inf', loading: boolean }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredData = data.filter((item) => {
    const matchSearch =
      item.designation.toLowerCase().includes(search.toLowerCase()) ||
      (item.code || item.jnf_code || item.inf_code || '').toLowerCase().includes(search.toLowerCase()) ||
      item.department_function.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <Paper elevation={0} sx={{ borderRadius: '12px', border: '1px solid #e2e8f0', bgcolor: '#ffffff', overflow: 'hidden' }}>
      {/* Table Toolbar / Header */}
      <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, borderBottom: '1px solid #e2e8f0' }}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Typography variant="h6" fontWeight={700} color="text.primary" fontSize={18}>
            {title}
          </Typography>
          <Chip label={`${filteredData.length} records`} size="small" sx={{ bgcolor: '#f1f5f9', color: '#475569', fontWeight: 600, fontSize: '0.75rem', borderRadius: '6px' }} />
        </Stack>

        <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
          <TextField
            size="small"
            placeholder="Search designation, code…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 20, color: 'text.secondary' }} /></InputAdornment> }}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px', bgcolor: '#f8fafc' }, width: { xs: '100%', sm: 240 } }}
          />
          <FormControl size="small" sx={{ minWidth: 150, width: { xs: '100%', sm: 'auto' } }}>
            <InputLabel sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>Filter Status</InputLabel>
            <Select
              value={statusFilter}
              label="Filter Status"
              onChange={(e) => setStatusFilter(e.target.value)}
              sx={{ borderRadius: '8px', bgcolor: '#f8fafc', fontSize: '0.875rem' }}
              startAdornment={<FilterListIcon sx={{ fontSize: 18, color: 'text.secondary', mr: 1, ml: 0.5 }} />}
            >
              <MenuItem value="all">All Statuses</MenuItem>
              <MenuItem value="draft">Draft</MenuItem>
              <MenuItem value="submitted">Submitted</MenuItem>
              <MenuItem value="approved">Approved</MenuItem>
              <MenuItem value="rejected">Rejected</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </Box>

      {/* Internal Scrollable Table Container */}
      <TableContainer sx={{ maxHeight: 450, overflowY: 'auto' }}>
        <Table stickyHeader sx={{ minWidth: 900 }}>
          <TableHead>
            <TableRow>
              {['Code', 'Designation & Dept', 'Location', 'Candidates', 'Start Date', 'Status', 'Submitted'].map((h) => (
                <TableCell key={h} sx={{ bgcolor: '#f8fafc', fontWeight: 700, fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', py: 2, borderBottom: '1px solid #e2e8f0', whiteSpace: 'nowrap' }}>
                  {h}
                </TableCell>
              ))}
              <TableCell align="right" sx={{ bgcolor: '#f8fafc', fontWeight: 700, fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', py: 2, borderBottom: '1px solid #e2e8f0' }}>
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 8 }).map((_, j) => (
                    <TableCell key={j}><Skeleton height={32} animation="wave" /></TableCell>
                  ))}
                </TableRow>
              ))
            ) : filteredData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
                  <AssignmentIcon sx={{ fontSize: 48, color: '#cbd5e1', mb: 2, display: 'block', mx: 'auto' }} />
                  <Typography color="text.secondary" variant="body1" fontWeight={500}>No records found matching your criteria.</Typography>
                </TableCell>
              </TableRow>
            ) : (
              filteredData.map((item) => (
                <TableRow key={item.id} hover sx={{ '&:hover': { bgcolor: '#fbfcfd' }, '& td': { py: 1.8, borderBottom: '1px solid #f1f5f9' } }}>
                  <TableCell>
                    <Typography variant="body2" fontWeight={700} color="#7d0000" fontFamily="monospace" fontSize={13}>
                      {item.code || item.jnf_code || item.inf_code}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600} color="text.primary" fontSize={14}>
                      {item.designation}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 0.5 }}>
                      <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: DEPT_COLORS[item.department_function] || '#94a3b8' }} />
                      <Typography variant="caption" color="text.secondary" fontSize={12} fontWeight={500}>
                        {item.department_function}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75 }}>
                      <LocationOnIcon sx={{ fontSize: 16, color: 'text.disabled', mt: 0.2 }} />
                      <Box>
                        <Typography variant="body2" fontSize={13} color="text.primary" fontWeight={500}>{item.location_text || '—'}</Typography>
                        <Typography variant="caption" color="text.secondary" fontSize={12} display="block" mt={0.25}>{LOCATION_LABEL[item.location_type] || item.location_type}</Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <GroupsIcon sx={{ fontSize: 16, color: 'text.disabled' }} />
                      <Typography variant="body2" fontSize={13} fontWeight={500} color="text.primary">
                        {item.min_recruits ?? '?'} – {item.max_recruits ?? '?'}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <CalendarMonthIcon sx={{ fontSize: 16, color: 'text.disabled' }} />
                      <Typography variant="body2" fontSize={13} color="text.primary" fontWeight={500}>
                        {item.joining_date ? new Date(item.joining_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <JnfStatusChip status={item.status} />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontSize={13} color="text.secondary" fontWeight={500}>
                      {item.submitted_at ? new Date(item.submitted_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <Tooltip title="View Details" arrow placement="top">
                        <IconButton component={Link} href={`/dashboard/${typeCode}s/${item.id}`} size="small" sx={{ bgcolor: '#f1f5f9', color: '#334155', '&:hover': { bgcolor: '#e2e8f0', color: '#0f172a' }, borderRadius: '8px' }}>
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      {item.status !== 'draft' && (
                        <Tooltip title="Download PDF" arrow placement="top">
                          <IconButton
                            onClick={() => window.open(`${process.env.NEXT_PUBLIC_API_URL}/pdf/${typeCode}/${item.id}`, '_blank')}
                            size="small"
                            sx={{ bgcolor: '#ecfdf5', color: '#059669', '&:hover': { bgcolor: '#d1fae5', color: '#047857' }, borderRadius: '8px' }}
                          >
                            <DownloadIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Stack>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}

// ─── Main Dashboard Page ─────────────────────────────────────────────────────

export default function DashboardPage() {
  const [jnfs, setJnfs] = useState<any[]>(MOCK_JNFS);
  const [infs, setInfs] = useState<any[]>(MOCK_INFS);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      setUser(JSON.parse(localStorage.getItem('user') || '{}'));
    } catch {}

    const companyId = (() => {
      try { return JSON.parse(localStorage.getItem('user') || '{}')?.company_id; } catch { return null; }
    })();

    const fetchData = async () => {
      setLoading(true);
      try {
        const [jnfsRes, infsRes] = await Promise.all([
          api.get('/dashboard/jnfs', companyId ? { params: { company_id: companyId } } : {}),
          api.get('/dashboard/infs', companyId ? { params: { company_id: companyId } } : {}),
        ]);
        setJnfs(jnfsRes.data.data || []);
        setInfs(infsRes.data.data || []);
      } catch {
        // Fallback to mock data already populated in state
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  })();

  return (
    <DashboardLayout>
      <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: '1600px', mx: 'auto' }}>
        
        {/* Header Section */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4, flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="h5" fontWeight={800} color="text.primary">
              {greeting}, {user?.name?.split(' ')[0] || 'Recruiter'} 👋
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              Manage and track all your recruitment forms in one place.
            </Typography>
          </Box>
          <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
            <Button
              component={Link}
              href="/dashboard/infs/new"
              variant="outlined"
              startIcon={<AddIcon />}
              sx={{ borderRadius: '10px', px: 3, py: 1.2, fontWeight: 700, fontSize: 14, textTransform: 'none', color: 'primary.main', borderColor: 'primary.main', '&:hover': { bgcolor: 'rgba(125,0,0,0.04)' } }}
            >
              New INF
            </Button>
            <Button
              component={Link}
              href="/dashboard/jnfs/new"
              variant="contained"
              startIcon={<AddIcon />}
              sx={{ background: 'linear-gradient(90deg, #7d0000, #4a0000)', borderRadius: '10px', px: 3, py: 1.2, fontWeight: 700, fontSize: 14, boxShadow: '0 4px 14px rgba(125,0,0,0.25)', textTransform: 'none', '&:hover': { background: 'linear-gradient(90deg, #5c0000, #360000)', boxShadow: '0 6px 20px rgba(125,0,0,0.35)' } }}
            >
              New JNF
            </Button>
          </Stack>
        </Box>

        {/* Form Tables Stack */}
        <Stack spacing={4}>
          <FormTable title="Job Notification Forms (JNF)" data={jnfs} typeCode="jnf" loading={loading} />
          <FormTable title="Internship Notification Forms (INF)" data={infs} typeCode="inf" loading={loading} />
        </Stack>

      </Box>
    </DashboardLayout>
  );
}