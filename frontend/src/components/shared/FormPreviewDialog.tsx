'use client';

import React from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Box, Typography, Button, Divider, Paper, Chip, Grid,
  Table, TableHead, TableBody, TableRow, TableCell,
  Avatar, IconButton, useMediaQuery, useTheme,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import SchoolIcon from '@mui/icons-material/School';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import GavelIcon from '@mui/icons-material/Gavel';
import SendIcon from '@mui/icons-material/Send';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import PeopleIcon from '@mui/icons-material/People';
import DescriptionIcon from '@mui/icons-material/Description';
import CircularProgress from '@mui/material/CircularProgress';
import { getCurrencySymbol } from '@/lib/currencies';

/* ---------- types ---------- */
interface BranchEntry { selected?: boolean; min_cgpa?: string; max_backlogs?: string; }
type ProgramMap = Record<string, BranchEntry>;

interface PreviewProps {
  open: boolean;
  onClose: () => void;
  onConfirmSubmit: () => void;
  formData: Record<string, unknown>;
  /** 'jnf' | 'inf' */
  formType: 'jnf' | 'inf';
  submitting?: boolean;
}

/* ---------- helpers ---------- */
const str = (v: unknown, fallback = '—'): string => {
  if (v === undefined || v === null || v === '') return fallback;
  return String(v);
};

const arr = (v: unknown): string[] => {
  if (Array.isArray(v)) return v.map(String);
  return [];
};

/* ---------- sub-components ---------- */
function SectionCard({
  icon,
  color,
  title,
  children,
}: {
  icon: React.ReactNode;
  color: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Paper
      elevation={0}
      sx={{
        border: `1px solid ${color}25`,
        borderRadius: '16px',
        overflow: 'hidden',
        mb: 3,
      }}
    >
      <Box
        sx={{
          px: 2.5,
          py: 1.8,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          background: `linear-gradient(135deg, ${color}08, ${color}12)`,
          borderBottom: `1px solid ${color}15`,
        }}
      >
        <Avatar sx={{ bgcolor: color, width: 32, height: 32 }}>{icon}</Avatar>
        <Typography fontWeight={700} fontSize={15} color="#1e293b">
          {title}
        </Typography>
      </Box>
      <Box sx={{ p: 2.5 }}>{children}</Box>
    </Paper>
  );
}

function FieldRow({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  const isEmpty = value === '—' || !value;
  return (
    <Box sx={{ display: 'flex', gap: 1.5, py: 0.8, alignItems: 'flex-start' }}>
      {icon && (
        <Box sx={{ color: '#94a3b8', mt: 0.3, minWidth: 20, display: 'flex', justifyContent: 'center' }}>
          {icon}
        </Box>
      )}
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: 10 }}>
          {label}
        </Typography>
        <Typography
          fontSize={13}
          fontWeight={isEmpty ? 400 : 500}
          color={isEmpty ? 'text.disabled' : '#1e293b'}
          sx={{ wordBreak: 'break-word' }}
        >
          {value}
        </Typography>
      </Box>
    </Box>
  );
}

/* ---------- Eligibility Renderer ---------- */
const SECTION_LABELS: Record<string, string> = {
  btech: 'B.Tech / Dual Degree / Int. M.Tech',
  mtech: 'M.Tech (GATE)',
  msc: 'M.Sc / M.Sc.Tech (JAM)',
  mba: 'MBA (CAT)',
};
const SECTION_ORDER = ['btech', 'mtech', 'msc', 'mba'] as const;

function EligibilityPreview({ eligibility }: { eligibility: Record<string, unknown> }) {
  if (!eligibility || typeof eligibility !== 'object') {
    return <Typography fontSize={13} color="text.secondary" fontStyle="italic">No eligibility data provided.</Typography>;
  }

  const sections: { title: string; rows: { branch: string; cgpa: string; backlogs: string }[] }[] = [];

  for (const key of SECTION_ORDER) {
    const map = eligibility[key] as ProgramMap | undefined;
    if (!map || typeof map !== 'object') continue;
    const rows: { branch: string; cgpa: string; backlogs: string }[] = [];
    for (const [branch, entry] of Object.entries(map)) {
      if (!entry?.selected) continue;
      rows.push({
        branch,
        cgpa: entry.min_cgpa?.trim() ? String(entry.min_cgpa) : '—',
        backlogs: entry.max_backlogs?.trim() ? String(entry.max_backlogs) : '—',
      });
    }
    if (rows.length > 0) {
      sections.push({ title: SECTION_LABELS[key], rows });
    }
  }

  const phd = typeof eligibility.phd === 'string' && (eligibility.phd as string).trim() ? (eligibility.phd as string).trim() : null;
  const ma = Boolean(eligibility.ma);

  if (sections.length === 0 && !phd && !ma) {
    return <Typography fontSize={13} color="text.secondary" fontStyle="italic">No branches selected.</Typography>;
  }

  return (
    <Box>
      {sections.map(sec => (
        <Paper key={sec.title} elevation={0} sx={{ mb: 1.5, border: '1px solid rgba(125,0,0,0.12)', borderRadius: '10px', overflow: 'hidden' }}>
          <Box sx={{ px: 2, py: 0.8, bgcolor: 'rgba(125,0,0,0.05)' }}>
            <Typography variant="subtitle2" fontWeight={700} fontSize={12} color="#7d0000">{sec.title}</Typography>
          </Box>
          <Table size="small" sx={{ '& td, & th': { fontSize: 12, py: 0.5 } }}>
            <TableHead>
              <TableRow sx={{ bgcolor: '#fafafa' }}>
                <TableCell>Branch</TableCell>
                <TableCell align="right">Min. CGPA</TableCell>
                <TableCell align="right">Max Backlogs</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sec.rows.map(r => (
                <TableRow key={r.branch}>
                  <TableCell>{r.branch}</TableCell>
                  <TableCell align="right">{r.cgpa}</TableCell>
                  <TableCell align="right">{r.backlogs}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      ))}
      {(phd || ma) && (
        <Box sx={{ mt: 1, p: 1, borderRadius: '8px', bgcolor: '#f8fafc', border: '1px solid #e2e8f0' }}>
          {phd && <Typography variant="body2" fontSize={12}><strong>Ph.D:</strong> {phd}</Typography>}
          {ma && <Typography variant="body2" fontSize={12}><strong>M.A. Digital Humanities:</strong> Yes</Typography>}
        </Box>
      )}
    </Box>
  );
}

/* ---------- Selection Rounds Renderer ---------- */
function SelectionPreview({ selection }: { selection: Record<string, unknown> }) {
  if (!selection || typeof selection !== 'object') {
    return <Typography fontSize={13} color="text.secondary" fontStyle="italic">No selection data provided.</Typography>;
  }

  const stages = selection.stages as Record<string, boolean> | undefined;
  const testRounds = selection.test_rounds as { type: string; mode: string; duration: string; description: string }[] | undefined;
  const interviewRounds = selection.interview_rounds as { type: string; mode: string; duration: string; description: string }[] | undefined;

  const enabledStages = stages ? Object.entries(stages).filter(([, v]) => v).map(([k]) => k) : [];

  return (
    <Box>
      {enabledStages.length > 0 ? (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8, mb: 1.5 }}>
          {enabledStages.map((s, i) => (
            <Chip
              key={s}
              label={`${i + 1}. ${s}`}
              size="small"
              icon={<CheckCircleIcon sx={{ fontSize: '14px !important' }} />}
              sx={{ bgcolor: '#dcfce7', color: '#16a34a', fontWeight: 600, fontSize: 11 }}
            />
          ))}
        </Box>
      ) : (
        <Typography fontSize={13} color="text.secondary" fontStyle="italic" mb={1}>No stages selected.</Typography>
      )}

      {testRounds && testRounds.length > 0 && (
        <Box sx={{ mb: 1 }}>
          <Typography variant="caption" fontWeight={700} color="#64748b" sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: 10 }}>
            Test Rounds
          </Typography>
          {testRounds.map((r, i) => (
            <Typography key={i} fontSize={12} color="#1e293b" sx={{ ml: 1 }}>
              Round {i + 1}: {r.type} ({r.mode}){r.duration ? ` — ${r.duration} min` : ''}
            </Typography>
          ))}
        </Box>
      )}

      {interviewRounds && interviewRounds.length > 0 && (
        <Box>
          <Typography variant="caption" fontWeight={700} color="#64748b" sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: 10 }}>
            Interview Rounds
          </Typography>
          {interviewRounds.map((r, i) => (
            <Typography key={i} fontSize={12} color="#1e293b" sx={{ ml: 1 }}>
              Round {i + 1}: {r.type} ({r.mode}){r.duration ? ` — ${r.duration} min` : ''}
            </Typography>
          ))}
        </Box>
      )}

      {!!selection.team_members && (
        <Typography fontSize={12} color="#1e293b" mt={1}>
          <strong>Team members visiting:</strong> {String(selection.team_members)}
        </Typography>
      )}
      {!!selection.rooms_required && (
        <Typography fontSize={12} color="#1e293b">
          <strong>Rooms required:</strong> {String(selection.rooms_required)}
        </Typography>
      )}
    </Box>
  );
}

/* ---------- Salary / Stipend Renderer ---------- */
function SalaryPreview({ salary, isInf }: { salary: Record<string, unknown>; isInf: boolean }) {
  if (!salary || typeof salary !== 'object') {
    return <Typography fontSize={13} color="text.secondary" fontStyle="italic">No {isInf ? 'stipend' : 'salary'} data provided.</Typography>;
  }

  const currency = str(salary.currency, 'INR').split(' ')[0];
  const sym = getCurrencySymbol(currency);
  const sameForAll = salary.same_for_all !== false;
  const rows = salary.rows as Record<string, Record<string, string>> | undefined;

  return (
    <Box>
      <Box sx={{ display: 'flex', gap: 1, mb: 1.5, flexWrap: 'wrap' }}>
        <Chip label={`Currency: ${currency} (${sym})`} size="small" sx={{ fontWeight: 600, fontSize: 11, bgcolor: '#eff6ff', color: '#1d4ed8' }} />
        <Chip label={sameForAll ? 'Same for all programmes' : 'Per programme'} size="small" sx={{ fontWeight: 600, fontSize: 11, bgcolor: '#f0fdf4', color: '#16a34a' }} />
      </Box>

      {rows && (
        <Paper elevation={0} sx={{ border: '1px solid rgba(0,0,0,0.08)', borderRadius: '10px', overflow: 'hidden', mb: 1.5 }}>
          <Table size="small" sx={{ '& td, & th': { fontSize: 12, py: 0.5 } }}>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f8fafc' }}>
                <TableCell sx={{ fontWeight: 700 }}>Programme</TableCell>
                {isInf ? (
                  <>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Monthly Stipend</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Total Stipend</TableCell>
                  </>
                ) : (
                  <>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>CTC</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Base</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Take-home</TableCell>
                  </>
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {Object.entries(rows).map(([prog, vals]) => (
                <TableRow key={prog}>
                  <TableCell>{prog === 'all' ? 'All Programmes' : prog}</TableCell>
                  {isInf ? (
                    <>
                      <TableCell align="right">{vals.monthly_stipend ? `${sym}${vals.monthly_stipend}` : '—'}</TableCell>
                      <TableCell align="right">{vals.total_stipend ? `${sym}${vals.total_stipend}` : '—'}</TableCell>
                    </>
                  ) : (
                    <>
                      <TableCell align="right">{vals.ctc ? `${sym}${vals.ctc}` : '—'}</TableCell>
                      <TableCell align="right">{vals.base ? `${sym}${vals.base}` : '—'}</TableCell>
                      <TableCell align="right">{vals.takehome ? `${sym}${vals.takehome}` : '—'}</TableCell>
                    </>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      )}

      {!isInf && !!salary.gross_salary && (
        <FieldRow label="Gross Salary (Annual)" value={`${sym}${salary.gross_salary}`} />
      )}
      {!isInf && !!salary.ctc_breakup && (
        <FieldRow label="CTC Breakup" value={str(salary.ctc_breakup)} />
      )}
      {isInf && !!salary.stipend_monthly && (
        <FieldRow label="Base Monthly Stipend" value={`${sym}${salary.stipend_monthly}`} />
      )}
      {isInf && !!salary.stipend_breakup && (
        <FieldRow label="Stipend Breakup" value={str(salary.stipend_breakup)} />
      )}
      {isInf && !!salary.ppo_available && (
        <Box sx={{ mt: 1, p: 1.5, bgcolor: '#f0fdf4', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
          <Typography fontSize={12} fontWeight={600} color="#16a34a">PPO Available ✓</Typography>
          {!!salary.ppo_ctc && <Typography fontSize={12}>Indicative CTC: {sym}{String(salary.ppo_ctc)}</Typography>}
          {!!salary.ppo_details && <Typography fontSize={12}>{String(salary.ppo_details)}</Typography>}
        </Box>
      )}
    </Box>
  );
}

/* ---------- Main Preview Dialog ---------- */
export default function FormPreviewDialog({
  open,
  onClose,
  onConfirmSubmit,
  formData,
  formType,
  submitting = false,
}: PreviewProps) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('md'));
  const isInf = formType === 'inf';
  const fd = formData;

  // Determine which fields are missing / empty
  const missingFields: string[] = [];
  if (!fd.contact_name) missingFields.push('Contact Person Name');
  if (!isInf && !fd.job_title) missingFields.push('Job Title');
  if (isInf && !fd.designation) missingFields.push('Internship Designation');
  if (!fd.job_description) missingFields.push(isInf ? 'Internship Description' : 'Job Description');

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={fullScreen}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: fullScreen ? 0 : '20px',
          maxHeight: fullScreen ? '100%' : '90vh',
        },
      }}
    >
      {/* Header */}
      <DialogTitle
        sx={{
          background: 'linear-gradient(135deg, #1f0101, #4a0000)',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          py: 2.5,
          px: 3,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <DescriptionIcon sx={{ fontSize: 24 }} />
          <Box>
            <Typography fontWeight={800} fontSize={18}>
              {isInf ? 'INF' : 'JNF'} Preview
            </Typography>
            <Typography fontSize={12} sx={{ opacity: 0.8 }}>
              Review all details before submitting
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={onClose} sx={{ color: '#fff' }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ px: 3, py: 3 }} dividers>
        {/* Warnings */}
        {missingFields.length > 0 && (
          <Paper
            elevation={0}
            sx={{
              border: '1px solid #fde68a',
              borderRadius: '12px',
              p: 2,
              mb: 3,
              bgcolor: '#fffbeb',
              display: 'flex',
              gap: 1.5,
              alignItems: 'flex-start',
            }}
          >
            <WarningAmberIcon sx={{ color: '#f59e0b', mt: 0.3 }} />
            <Box>
              <Typography fontWeight={700} fontSize={13} color="#92400e" mb={0.5}>
                Some fields appear empty
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                {missingFields.map(f => (
                  <Chip key={f} label={f} size="small" sx={{ bgcolor: '#fef3c7', color: '#92400e', fontWeight: 600, fontSize: 10 }} />
                ))}
              </Box>
            </Box>
          </Paper>
        )}

        {/* 1. Job / Internship Profile */}
        <SectionCard
          icon={<WorkOutlineIcon sx={{ fontSize: 16 }} />}
          color="#7d0000"
          title={isInf ? 'Internship Profile' : 'Job Profile'}
        >
          <Grid container spacing={1}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FieldRow label="Contact Person" value={str(fd.contact_name)} icon={<PeopleIcon sx={{ fontSize: 16 }} />} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FieldRow
                label={isInf ? 'Internship Role / Designation' : 'Job Title'}
                value={isInf ? str(fd.designation) : str(fd.job_title)}
              />
            </Grid>
            {!isInf && !!fd.designation && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <FieldRow label="Formal Designation" value={str(fd.designation)} />
              </Grid>
            )}
            <Grid size={{ xs: 12, sm: 6 }}>
              <FieldRow label="Domain / Function" value={str(fd.domain)} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FieldRow label="Place of Posting" value={str(fd.place_of_posting)} icon={<LocationOnIcon sx={{ fontSize: 16 }} />} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FieldRow label="Work Mode" value={str(fd.location_mode)} />
            </Grid>
            {isInf && (
              <>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <FieldRow label="Internship Type" value={str(fd.internship_type)} />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <FieldRow label="Duration (Weeks)" value={str(fd.duration_weeks)} icon={<CalendarTodayIcon sx={{ fontSize: 16 }} />} />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <FieldRow label="Start Date" value={str(fd.start_date)} />
                </Grid>
              </>
            )}
            {!isInf && (
              <>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <FieldRow label="Job Type" value={str(fd.job_type)} />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <FieldRow label="Joining Month" value={str(fd.joining_month)} icon={<CalendarTodayIcon sx={{ fontSize: 16 }} />} />
                </Grid>
              </>
            )}
            <Grid size={{ xs: 12, sm: 6 }}>
              <FieldRow label={isInf ? 'Expected Interns (Max)' : 'Expected Hires'} value={str(fd.expected_hires)} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FieldRow label={isInf ? 'Minimum Interns' : 'Minimum Hires'} value={str(fd.min_hires)} />
            </Grid>
          </Grid>

          {/* Skills */}
          {!!arr(fd.skills).length && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="caption" fontWeight={700} color="#64748b" sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: 10 }}>
                Skills Required
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
                {arr(fd.skills).map(s => (
                  <Chip key={s} label={s} size="small" sx={{ fontWeight: 600, fontSize: 11, bgcolor: '#fdf2f2', color: '#7d0000' }} />
                ))}
              </Box>
            </Box>
          )}

          {/* Description */}
          {!!fd.job_description && (
            <Box sx={{ mt: 2, p: 1.5, bgcolor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <Typography variant="caption" fontWeight={700} color="#64748b" sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: 10 }}>
                {isInf ? 'Internship Description' : 'Job Description'}
              </Typography>
              <Typography fontSize={12} color="#1e293b" sx={{ whiteSpace: 'pre-wrap', mt: 0.5 }}>
                {String(fd.job_description)}
              </Typography>
            </Box>
          )}

          {!!fd.additional_info && (
            <Box sx={{ mt: 1, p: 1.5, bgcolor: '#fefce8', borderRadius: '8px', border: '1px solid #fde68a' }}>
              <Typography variant="caption" fontWeight={700} color="#92400e" sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: 10 }}>
                Additional Info
              </Typography>
              <Typography fontSize={12} color="#1e293b" sx={{ whiteSpace: 'pre-wrap', mt: 0.5 }}>
                {String(fd.additional_info)}
              </Typography>
            </Box>
          )}

          {!isInf && !!fd.bond_details && (
            <FieldRow label="Bond Details" value={str(fd.bond_details)} />
          )}
        </SectionCard>

        {/* 2. Eligibility */}
        <SectionCard
          icon={<SchoolIcon sx={{ fontSize: 16 }} />}
          color="#7c3aed"
          title="Eligibility & Courses"
        >
          <EligibilityPreview eligibility={fd.eligibility as Record<string, unknown>} />
          {!!fd.gender_filter && fd.gender_filter !== 'All' && (
            <Box sx={{ mt: 1.5 }}>
              <FieldRow label="Gender Preference" value={str(fd.gender_filter)} />
            </Box>
          )}
        </SectionCard>

        {/* 3. Salary / Stipend */}
        <SectionCard
          icon={<AttachMoneyIcon sx={{ fontSize: 16 }} />}
          color="#0891b2"
          title={isInf ? 'Stipend Details' : 'Salary Details'}
        >
          <SalaryPreview
            salary={(isInf ? fd.stipend : fd.salary) as Record<string, unknown>}
            isInf={isInf}
          />
        </SectionCard>

        {/* 4. Selection Process */}
        <SectionCard
          icon={<HowToRegIcon sx={{ fontSize: 16 }} />}
          color="#16a34a"
          title="Selection Process"
        >
          <SelectionPreview selection={fd.selection as Record<string, unknown>} />
        </SectionCard>
      </DialogContent>

      {/* Footer */}
      <DialogActions
        sx={{
          px: 3,
          py: 2.5,
          borderTop: '1px solid #f1f5f9',
          justifyContent: 'space-between',
          bgcolor: '#f8fafc',
        }}
      >
        <Button
          onClick={onClose}
          variant="outlined"
          sx={{
            borderRadius: '10px',
            textTransform: 'none',
            fontWeight: 600,
            px: 3,
            borderColor: '#e2e8f0',
            color: '#64748b',
          }}
        >
          ← Back to Edit
        </Button>
        <Button
          onClick={onConfirmSubmit}
          disabled={submitting}
          variant="contained"
          startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : <SendIcon />}
          sx={{
            borderRadius: '10px',
            textTransform: 'none',
            fontWeight: 700,
            px: 4,
            background: 'linear-gradient(90deg,#16a34a,#22c55e)',
            boxShadow: '0 4px 14px rgba(22,163,74,0.3)',
            '&:hover': { background: 'linear-gradient(90deg,#15803d,#16a34a)' },
          }}
        >
          {submitting ? `Submitting ${isInf ? 'INF' : 'JNF'}…` : `Confirm & Submit ${isInf ? 'INF' : 'JNF'}`}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
