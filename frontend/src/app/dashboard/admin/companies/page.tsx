'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TextField, InputAdornment, Select, MenuItem,
  FormControl, InputLabel, IconButton, Tooltip, Skeleton, Chip,
  Collapse, Button,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import BusinessIcon from '@mui/icons-material/Business';
import DownloadIcon from '@mui/icons-material/Download';
import LanguageIcon from '@mui/icons-material/Language';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PeopleIcon from '@mui/icons-material/People';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';

import DashboardLayout from '@/components/layout/DashboardLayout';
import api from '@/lib/api';

interface Contact {
  contact_name: string;
  designation: string;
  email: string;
  phone: string;
  is_primary: boolean;
}

interface Company {
  id: number;
  company_name: string;
  website: string;
  industry: string;
  company_type: string;
  about_company: string | null;
  headquarters_address: string;
  city: string | null;
  state: string | null;
  country: string | null;
  postal_code: string | null;
  official_email: string;
  official_phone: string;
  employee_count: string | null;
  date_of_establishment: string | null;
  annual_turnover: string | null;
  linkedin_url: string | null;
  industry_tags: string[] | null;
  hq_country: string | null;
  hq_city: string | null;
  nature_of_business: string | null;
  user_email: string | null;
  contacts: Contact[];
  created_at: string;
}

const TYPE_COLORS: Record<string, string> = {
  'Private': '#7c3aed',
  'Public': '#2563eb',
  'Government': '#059669',
  'MNC': '#dc2626',
  'Startup': '#ea580c',
  'PSU': '#0891b2',
};

function CompanyRow({ company }: { company: Company }) {
  const [open, setOpen] = useState(false);
  const primaryContact = company.contacts?.find(c => c.is_primary) || company.contacts?.[0];
  const typeColor = TYPE_COLORS[company.company_type] || '#64748b';

  return (
    <>
      <TableRow
        sx={{
          '&:hover': { bgcolor: '#f8faff' },
          transition: 'background 0.15s',
          '& td': { py: 1.8 },
          cursor: 'pointer',
        }}
        onClick={() => setOpen(!open)}
      >
        {/* Expand */}
        <TableCell sx={{ width: 40, pr: 0 }}>
          <IconButton size="small">
            {open ? <KeyboardArrowUpIcon fontSize="small" /> : <KeyboardArrowDownIcon fontSize="small" />}
          </IconButton>
        </TableCell>

        {/* Company Name */}
        <TableCell>
          <Typography variant="body2" fontWeight={700} fontSize={13}>
            {company.company_name}
          </Typography>
          <Typography variant="caption" color="text.secondary" fontSize={11}>
            {company.user_email || '—'}
          </Typography>
        </TableCell>

        {/* Type */}
        <TableCell>
          <Chip
            label={company.company_type || '—'}
            size="small"
            sx={{
              bgcolor: `${typeColor}14`,
              color: typeColor,
              fontWeight: 600,
              fontSize: 11,
              height: 22,
              border: `1px solid ${typeColor}30`,
            }}
          />
        </TableCell>

        {/* Industry */}
        <TableCell>
          <Typography variant="body2" fontSize={13} fontWeight={500}>
            {company.industry || '—'}
          </Typography>
        </TableCell>

        {/* Location */}
        <TableCell>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <LocationOnIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
            <Typography variant="body2" fontSize={13}>
              {[company.hq_city || company.city, company.hq_country || company.country].filter(Boolean).join(', ') || '—'}
            </Typography>
          </Box>
        </TableCell>

        {/* Contact Person */}
        <TableCell>
          {primaryContact ? (
            <>
              <Typography variant="body2" fontSize={13} fontWeight={600}>
                {primaryContact.contact_name}
              </Typography>
              <Typography variant="caption" color="text.secondary" fontSize={11}>
                {primaryContact.designation}
              </Typography>
            </>
          ) : '—'}
        </TableCell>

        {/* Official Email */}
        <TableCell>
          <Typography variant="body2" fontSize={12} color="text.secondary">
            {company.official_email || '—'}
          </Typography>
        </TableCell>

        {/* Registered */}
        <TableCell>
          <Typography variant="body2" fontSize={12} color="text.secondary">
            {company.created_at
              ? new Date(company.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
              : '—'}
          </Typography>
        </TableCell>
      </TableRow>

      {/* Expanded Detail Row */}
      <TableRow>
        <TableCell colSpan={8} sx={{ py: 0, border: open ? undefined : 'none' }}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ py: 2.5, px: 2, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {/* Company Details */}
              <Box sx={{ flex: '1 1 320px', minWidth: 280 }}>
                <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5, color: '#7d0000' }}>
                  Company Details
                </Typography>
                <DetailRow icon={<LanguageIcon />} label="Website" value={company.website} isLink />
                <DetailRow icon={<PhoneIcon />} label="Phone" value={company.official_phone} />
                <DetailRow icon={<PeopleIcon />} label="Employees" value={company.employee_count} />
                <DetailRow label="Turnover" value={company.annual_turnover} />
                <DetailRow label="Established" value={company.date_of_establishment ? new Date(company.date_of_establishment).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : null} />
                <DetailRow label="Nature" value={company.nature_of_business} />
                <DetailRow label="Address" value={company.headquarters_address} />
                {company.linkedin_url && <DetailRow label="LinkedIn" value={company.linkedin_url} isLink />}
                {company.about_company && (
                  <Box sx={{ mt: 1.5 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>About</Typography>
                    <Typography variant="body2" fontSize={12} color="text.secondary" sx={{ mt: 0.3 }}>
                      {company.about_company}
                    </Typography>
                  </Box>
                )}
              </Box>

              {/* Contacts */}
              <Box sx={{ flex: '1 1 320px', minWidth: 280 }}>
                <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5, color: '#7d0000' }}>
                  Contact Persons ({company.contacts?.length || 0})
                </Typography>
                {company.contacts?.length ? company.contacts.map((c, i) => (
                  <Paper key={i} elevation={0} sx={{ p: 1.5, mb: 1, borderRadius: 2, bgcolor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" fontWeight={600} fontSize={13}>{c.contact_name}</Typography>
                      {c.is_primary && <Chip label="Primary" size="small" sx={{ height: 18, fontSize: 10, bgcolor: '#dcfce7', color: '#15803d' }} />}
                    </Box>
                    <Typography variant="caption" color="text.secondary">{c.designation}</Typography>
                    <Box sx={{ display: 'flex', gap: 2, mt: 0.5, flexWrap: 'wrap' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
                        <EmailIcon sx={{ fontSize: 12, color: '#94a3b8' }} />
                        <Typography variant="caption" fontSize={11}>{c.email}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
                        <PhoneIcon sx={{ fontSize: 12, color: '#94a3b8' }} />
                        <Typography variant="caption" fontSize={11}>{c.phone}</Typography>
                      </Box>
                    </Box>
                  </Paper>
                )) : <Typography variant="body2" color="text.secondary" fontSize={12}>No contacts on file.</Typography>}
              </Box>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
}

function DetailRow({ icon, label, value, isLink }: { icon?: React.ReactNode; label: string; value: string | null | undefined; isLink?: boolean }) {
  if (!value) return null;
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mb: 0.8 }}>
      {icon && <Box sx={{ mt: 0.2, color: '#94a3b8', '& svg': { fontSize: 15 } }}>{icon}</Box>}
      <Box>
        <Typography variant="caption" color="text.secondary" fontWeight={600} fontSize={10} textTransform="uppercase" letterSpacing={0.5}>
          {label}
        </Typography>
        {isLink ? (
          <Typography variant="body2" fontSize={12} component="a" href={value.startsWith('http') ? value : `https://${value}`} target="_blank" rel="noopener" sx={{ color: '#2563eb', display: 'block', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>
            {value}
          </Typography>
        ) : (
          <Typography variant="body2" fontSize={12} color="text.primary">{value}</Typography>
        )}
      </Box>
    </Box>
  );
}

export default function AdminCompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await api.get('/admin/companies');
        setCompanies(res.data.data || []);
      } catch (err) {
        console.error('Failed to fetch companies', err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = companies.filter((c) => {
    const q = search.toLowerCase();
    const matchSearch =
      c.company_name.toLowerCase().includes(q) ||
      (c.industry ?? '').toLowerCase().includes(q) ||
      (c.official_email ?? '').toLowerCase().includes(q) ||
      (c.hq_city ?? c.city ?? '').toLowerCase().includes(q);
    const matchType = typeFilter === 'all' || c.company_type === typeFilter;
    return matchSearch && matchType;
  });

  const companyTypes = [...new Set(companies.map(c => c.company_type).filter(Boolean))];

  const handleDownloadExcel = useCallback(async () => {
    if (!companies.length) return;

    const XLSX = await import('xlsx');

    // Build flat rows — one row per company, primary contact info merged in
    const rows = companies.map((c) => {
      const primary = c.contacts?.find(ct => ct.is_primary) || c.contacts?.[0];
      return {
        'Company Name': c.company_name,
        'Company Type': c.company_type,
        'Industry': c.industry,
        'Website': c.website,
        'Official Email': c.official_email,
        'Official Phone': c.official_phone,
        'Employee Count': c.employee_count || '',
        'Annual Turnover': c.annual_turnover || '',
        'Date of Establishment': c.date_of_establishment || '',
        'Nature of Business': c.nature_of_business || '',
        'HQ City': c.hq_city || c.city || '',
        'HQ Country': c.hq_country || c.country || '',
        'Address': c.headquarters_address || '',
        'State': c.state || '',
        'Postal Code': c.postal_code || '',
        'LinkedIn': c.linkedin_url || '',
        'User Email (Login)': c.user_email || '',
        'Primary Contact Name': primary?.contact_name || '',
        'Primary Contact Designation': primary?.designation || '',
        'Primary Contact Email': primary?.email || '',
        'Primary Contact Phone': primary?.phone || '',
        'Total Contacts': c.contacts?.length || 0,
        'Registered On': c.created_at ? new Date(c.created_at).toLocaleDateString('en-IN') : '',
      };
    });

    const ws = XLSX.utils.json_to_sheet(rows);

    // Auto-size columns
    const colWidths = Object.keys(rows[0]).map((key) => ({
      wch: Math.max(key.length, ...rows.map(r => String((r as Record<string, unknown>)[key] ?? '').length)) + 2,
    }));
    ws['!cols'] = colWidths;

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Companies');
    XLSX.writeFile(wb, `Company_Profiles_${new Date().toISOString().slice(0, 10)}.xlsx`);
  }, [companies]);

  return (
    <DashboardLayout>
      <Box sx={{ p: { xs: 2, md: 4 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4, flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="h5" fontWeight={800} color="text.primary">
              Company Profiles
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              View details of all registered companies and download as Excel.
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
            onClick={handleDownloadExcel}
            disabled={!companies.length}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              borderRadius: 2,
              px: 2.5,
              boxShadow: 'none',
              bgcolor: '#15803d',
              '&:hover': { bgcolor: '#166534', boxShadow: '0 4px 12px rgba(21,128,61,0.25)' },
            }}
          >
            Download Excel
          </Button>
        </Box>

        <Paper elevation={0} sx={{ borderRadius: '20px', border: '1px solid rgba(0,0,0,0.06)', overflow: 'hidden' }}>
          {/* Toolbar */}
          <Box sx={{ px: 3, py: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, borderBottom: '1px solid rgba(0,0,0,0.05)', bgcolor: '#fff' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TrendingUpIcon sx={{ color: '#7d0000', fontSize: 22 }} />
              <Typography variant="h6" fontWeight={700} fontSize={17}>Companies Directory</Typography>
              <Chip label={`${filtered.length} records`} size="small" sx={{ bgcolor: '#fdf2f2', color: '#1d4ed8', fontWeight: 600, fontSize: 11, height: 22, ml: 0.5 }} />
            </Box>
            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
              <TextField
                size="small"
                placeholder="Search company, industry…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px', bgcolor: '#f8fafc', fontSize: 14 }, width: 260 }}
              />
              <FormControl size="small" sx={{ minWidth: 140 }}>
                <InputLabel>Type</InputLabel>
                <Select value={typeFilter} label="Type" onChange={(e) => setTypeFilter(e.target.value)} sx={{ borderRadius: '10px', bgcolor: '#f8fafc', fontSize: 14 }}>
                  <MenuItem value="all">All Types</MenuItem>
                  {companyTypes.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                </Select>
              </FormControl>
            </Box>
          </Box>

          {/* Table */}
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#f8fafc' }}>
                  <TableCell sx={{ width: 40 }} />
                  {['Company', 'Type', 'Industry', 'Location', 'Contact Person', 'Email', 'Registered'].map(h => (
                    <TableCell key={h} sx={{ fontWeight: 700, fontSize: 12, color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.5, py: 1.5, whiteSpace: 'nowrap' }}>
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
                          <BusinessIcon sx={{ fontSize: 48, color: '#cbd5e1', mb: 1, display: 'block', mx: 'auto' }} />
                          <Typography color="text.secondary" variant="body2">
                            No companies found matching your criteria.
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )
                  : filtered.map(c => <CompanyRow key={c.id} company={c} />)
                }
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Box>
    </DashboardLayout>
  );
}
