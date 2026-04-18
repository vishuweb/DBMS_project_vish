'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Avatar,
  Skeleton,
  Chip,
  Divider,
  Alert,
} from '@mui/material';
import BusinessIcon from '@mui/icons-material/Business';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import LanguageIcon from '@mui/icons-material/Language';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import api from '@/lib/api';

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, py: 1.2, borderBottom: '1px solid rgba(0,0,0,0.04)' }}>
      <Box sx={{ color: 'primary.main', mt: 0.2 }}>{icon}</Box>
      <Box>
        <Typography variant="caption" color="text.secondary" fontSize={11} textTransform="uppercase" letterSpacing={0.6}>{label}</Typography>
        <Typography variant="body2" fontWeight={500} fontSize={14}>{value}</Typography>
      </Box>
    </Box>
  );
}

export default function ProfilePage() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [company, setCompany] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      setError('');
      try {
        let companyId: number | null = null;
        try {
          const u = JSON.parse(localStorage.getItem('user') || '{}');
          companyId = u?.company_id ?? null;
        } catch { /* ignore */ }

        if (!companyId) {
          setError('Company information not found. Please log out and log back in.');
          setLoading(false);
          return;
        }

        const res = await api.get('/profile', { params: { company_id: companyId } });
        setCompany(res.data);
      } catch {
        setError('Failed to load company profile. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  return (
    <DashboardLayout>
      <Box sx={{ p: { xs: 2, md: 4 } }}>
        <Typography variant="h5" fontWeight={800} mb={0.5}>Company Profile</Typography>
        <Typography variant="body2" color="text.secondary" mb={4}>Your registered company details</Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: '12px' }}>{error}</Alert>
        )}

        {loading ? (
          <Grid container spacing={3}>
            {[1, 2].map((i) => (
              <Grid size={{ xs: 12, md: 6 }} key={i}>
                <Skeleton variant="rectangular" height={280} sx={{ borderRadius: 3 }} />
              </Grid>
            ))}
          </Grid>
        ) : company ? (
          <Grid container spacing={3}>
            {/* Company Card */}
            <Grid size={{ xs: 12, md: 8 }}>
              <Paper elevation={0} sx={{ borderRadius: '20px', border: '1px solid rgba(0,0,0,0.06)', overflow: 'hidden' }}>
                {/* Header gradient */}
                <Box
                  sx={{
                    background: 'linear-gradient(135deg, #580000 0%, #2d0000 100%)',
                    px: 4,
                    py: 4,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2.5,
                  }}
                >
                  <Avatar
                    sx={{
                      width: 64,
                      height: 64,
                      bgcolor: 'primary.main',
                      fontSize: 28,
                      fontWeight: 800,
                      border: '3px solid rgba(255,255,255,0.2)',
                    }}
                  >
                    {company.company_name?.charAt(0) ?? 'C'}
                  </Avatar>
                  <Box>
                    <Typography variant="h5" fontWeight={800} color="#fff">{company.company_name}</Typography>
                    <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.65)' }}>
                      {company.industry} &nbsp;·&nbsp; {company.company_type}
                    </Typography>
                    {Array.isArray(company.industry_tags) && company.industry_tags.length > 0 && (
                      <Box sx={{ display: 'flex', gap: 0.8, mt: 1, flexWrap: 'wrap' }}>
                        {company.industry_tags.map((tag: string) => (
                          <Chip
                            key={tag}
                            label={tag}
                            size="small"
                            sx={{ bgcolor: 'rgba(255,255,255,0.12)', color: '#fff', fontSize: 11, height: 22, fontWeight: 500 }}
                          />
                        ))}
                      </Box>
                    )}
                  </Box>
                </Box>

                <Box sx={{ p: 3 }}>
                  {company.about_company && (
                    <>
                      <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.7, fontSize: 11 }}>
                        About
                      </Typography>
                      <Typography variant="body2" color="text.secondary" lineHeight={1.7} mt={0.5} mb={2.5} fontSize={14}>
                        {company.about_company}
                      </Typography>
                      <Divider sx={{ mb: 2 }} />
                    </>
                  )}

                  <InfoRow icon={<EmailIcon fontSize="small" />} label="Official Email" value={company.official_email} />
                  <InfoRow icon={<PhoneIcon fontSize="small" />} label="Phone" value={company.official_phone} />
                  <InfoRow icon={<LanguageIcon fontSize="small" />} label="Website" value={company.website} />
                  <InfoRow icon={<LinkedInIcon fontSize="small" />} label="LinkedIn" value={company.linkedin_url} />
                  <InfoRow
                    icon={<LocationOnIcon fontSize="small" />}
                    label="Address"
                    value={[company.hq_city, company.hq_country, company.city, company.country].filter(Boolean).join(', ')}
                  />
                </Box>
              </Paper>
            </Grid>

            {/* Stats sidebar */}
            <Grid size={{ xs: 12, md: 4 }}>
              <Paper elevation={0} sx={{ borderRadius: '20px', border: '1px solid rgba(0,0,0,0.06)', p: 3, mb: 3 }}>
                <Typography variant="subtitle2" fontWeight={700} mb={2}>Company Facts</Typography>
                {[
                  { label: 'Nature of Business', value: company.nature_of_business },
                  { label: 'Employees', value: company.employee_count },
                  { label: 'Annual Turnover', value: company.annual_turnover },
                  {
                    label: 'Established',
                    value: company.date_of_establishment
                      ? new Date(company.date_of_establishment).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
                      : null,
                  },
                ].map(({ label, value }) =>
                  value ? (
                    <Box key={label} sx={{ py: 1.2, borderBottom: '1px solid rgba(0,0,0,0.04)' }}>
                      <Typography variant="caption" color="text.secondary" fontSize={11} textTransform="uppercase" letterSpacing={0.6}>{label}</Typography>
                      <Typography variant="body2" fontWeight={600} fontSize={14}>{value}</Typography>
                    </Box>
                  ) : null
                )}
              </Paper>

              {/* Contacts */}
              {company.contacts && company.contacts.length > 0 && (
                <Paper elevation={0} sx={{ borderRadius: '20px', border: '1px solid rgba(0,0,0,0.06)', p: 3, mb: 3 }}>
                  <Typography variant="subtitle2" fontWeight={700} mb={2}>Key Contacts</Typography>
                  {company.contacts.map((c: { id: number; contact_name: string; designation: string; email: string; phone: string; contact_type: string }) => (
                    <Box key={c.id} sx={{ py: 1.5, borderBottom: '1px solid rgba(0,0,0,0.04)', '&:last-child': { borderBottom: 'none' } }}>
                      <Typography variant="body2" fontWeight={600} fontSize={13}>{c.contact_name}</Typography>
                      <Typography variant="caption" color="text.secondary">{c.designation}</Typography>
                      <Typography variant="caption" color="text.secondary" display="block">{c.email} · {c.phone}</Typography>
                      <Chip
                        label={c.contact_type.replace(/_/g, ' ')}
                        size="small"
                        sx={{ mt: 0.5, bgcolor: '#fdf2f2', color: 'primary.main', fontSize: 10, height: 18, fontWeight: 600, textTransform: 'capitalize' }}
                      />
                    </Box>
                  ))}
                </Paper>
              )}

              <Paper
                elevation={0}
                sx={{
                  borderRadius: '20px',
                  border: '1px solid rgba(0,0,0,0.06)',
                  p: 3,
                  background: 'linear-gradient(135deg, #fdf2f2, #fae3e3)',
                }}
              >
                <BusinessIcon sx={{ color: 'primary.main', fontSize: 32, mb: 1.5 }} />
                <Typography variant="subtitle2" fontWeight={700} mb={1}>Need to update your profile?</Typography>
                <Typography variant="body2" color="text.secondary" fontSize={13}>
                  Contact the IIT (ISM) Placement Cell to update your company details.
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        ) : null}
      </Box>
    </DashboardLayout>
  );
}
