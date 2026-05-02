'use client';

import { useState, useEffect } from 'react';
import {
  Box, Grid, TextField, Typography, Button, Divider,
  FormControlLabel, Checkbox, Paper, Switch, FormControl,
  InputLabel, Select, MenuItem, Collapse, IconButton,
} from '@mui/material';
import TuneIcon from '@mui/icons-material/Tune';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

interface Props {
  formData: Record<string, unknown>;
  updateForm: (data: Record<string, unknown>) => void;
  onNext: (patch?: Record<string, unknown>) => void | Promise<void>;
  onBack: () => void;
  onSaveDraft?: (patch?: Record<string, unknown>) => void | Promise<void>;
  fieldErrors?: Record<string, string>;
}

const BTECH_BRANCHES = [
  'CSE', 'EE', 'ECE', 'ME', 'CE', 'CHE', 'MME', 'Mining', 'Petroleum',
  'Dual Degree CSE', 'Dual Degree EE', 'Dual Degree ME', 'Int. M.Tech EE',
];
const MTECH_BRANCHES = [
  'Data Analytics', 'VLSI Design', 'Communication Engg.', 'Power Systems',
  'Thermal Engg.', 'Structural Engg.', 'Geotechnical Engg.',
  'Manufacturing Engg.', 'Signal Processing',
];
const MSC_BRANCHES = [
  'Physics', 'Chemistry', 'Mathematics', 'Geology', 'Applied Geology',
  'Applied Geophysics', 'Environmental Sc.', 'M.Sc.Tech Applied Geology',
];
const MBA_BRANCHES = ['Business Analytics', 'Finance', 'Human Resources', 'Operations', 'Marketing'];

interface BranchEntry {
  selected: boolean;
  min_cgpa: string;
  max_backlogs: string;
}

type ProgramMap = Record<string, BranchEntry>;

function defaultEntries(branches: string[]): ProgramMap {
  return Object.fromEntries(branches.map(b => [b, { selected: false, min_cgpa: '', max_backlogs: '' }]));
}

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '8px',
    '&:hover fieldset': { borderColor: '#8A0303' },
    '&.Mui-focused fieldset': { borderColor: '#7d0000' },
  },
};

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, mb: 2 }}>
      <Box sx={{ width: 4, height: 20, bgcolor: '#7d0000', borderRadius: '2px', mt: 0.3 }} />
      <Box>
        <Typography fontWeight={700} fontSize={15} color="#1e293b">{title}</Typography>
        {subtitle && <Typography variant="caption" color="text.secondary">{subtitle}</Typography>}
      </Box>
      <Divider sx={{ flex: 1, alignSelf: 'center', ml: 1 }} />
    </Box>
  );
}

function ProgramSection({
  title, branches, entries, onChange, color = '#7d0000', sectionKey, fieldErrors = {},
}: {
  title: string;
  branches: string[];
  entries: ProgramMap;
  onChange: (map: ProgramMap) => void;
  color?: string;
  sectionKey: 'btech' | 'mtech' | 'msc' | 'mba';
  fieldErrors?: Record<string, string>;
}) {
  const [open, setOpen] = useState(true);
  const emptyEntry: BranchEntry = { selected: false, min_cgpa: '', max_backlogs: '' };

  const toggleBranch = (b: string) => {
    const current = entries[b] ?? emptyEntry;
    onChange({ ...entries, [b]: { ...current, selected: !current.selected } });
  };

  const updateField = (b: string, field: 'min_cgpa' | 'max_backlogs', value: string) => {
    const current = entries[b] ?? emptyEntry;
    onChange({ ...entries, [b]: { ...current, [field]: value } });
  };

  const selectedCount = branches.filter(b => entries[b]?.selected).length;

  return (
    <Paper
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: selectedCount > 0 ? `${color}40` : 'rgba(0,0,0,0.08)',
        borderRadius: '14px',
        overflow: 'hidden',
        mb: 2,
        transition: 'border-color 0.2s',
      }}
    >
      <Box
        sx={{
          px: 2.5, py: 1.8,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          bgcolor: selectedCount > 0 ? `${color}08` : '#f8fafc',
          cursor: 'pointer',
          '&:hover': { bgcolor: `${color}10` },
        }}
        onClick={() => setOpen(o => !o)}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Typography fontWeight={700} fontSize={14} color="#1e293b">{title}</Typography>
          {selectedCount > 0 && (
            <Box sx={{ px: 1, py: 0.2, bgcolor: color, borderRadius: '6px' }}>
              <Typography fontSize={11} color="#fff" fontWeight={700}>{selectedCount} selected</Typography>
            </Box>
          )}
        </Box>
        <IconButton size="small">
          {open ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
        </IconButton>
      </Box>

      <Collapse in={open}>
        <Box sx={{ px: 2.5, pt: 1.5, pb: 2.5 }}>
          {/* Header row */}
          <Grid container sx={{ mb: 1, px: 1 }}>
            <Grid size={{ xs: 12, sm: 5 }}>
              <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase" letterSpacing={0.5}>
                Branch / Programme
              </Typography>
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }} sx={{ textAlign: 'center' }}>
              <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase" letterSpacing={0.5}>
                Min. CGPA / CPI
              </Typography>
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }} sx={{ textAlign: 'center' }}>
              <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase" letterSpacing={0.5}>
                Max. Backlogs
              </Typography>
            </Grid>
          </Grid>
          <Divider sx={{ mb: 1.5 }} />

          {branches.map(b => (
            <Grid
              container
              key={b}
              alignItems="center"
              spacing={1}
              sx={{
                py: 0.6, px: 1, borderRadius: '8px',
                '&:hover': { bgcolor: '#f8fafc' }, transition: 'background 0.15s',
              }}
            >
              <Grid size={{ xs: 12, sm: 5 }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={entries[b]?.selected || false}
                      onChange={() => toggleBranch(b)}
                      size="small"
                      sx={{ '&.Mui-checked': { color } }}
                    />
                  }
                  label={
                    <Typography fontSize={13} fontWeight={entries[b]?.selected ? 600 : 400}>{b}</Typography>
                  }
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 3 }}>
                <TextField
                  size="small" type="number" placeholder="e.g. 6.5"
                  disabled={!entries[b]?.selected}
                  value={entries[b]?.min_cgpa || ''}
                  onChange={e => updateField(b, 'min_cgpa', e.target.value)}
                  inputProps={{ min: 0, max: 10, step: 0.1 }}
                  sx={{ ...fieldSx, '& input': { textAlign: 'center', fontSize: 13 } }}
                  fullWidth
                  error={!!fieldErrors[`elig.${sectionKey}.${b}.min_cgpa`]}
                  helperText={entries[b]?.selected ? (fieldErrors[`elig.${sectionKey}.${b}.min_cgpa`] || '') : ''}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 3 }}>
                <TextField
                  size="small" type="number" placeholder="e.g. 0"
                  disabled={!entries[b]?.selected}
                  value={entries[b]?.max_backlogs || ''}
                  onChange={e => updateField(b, 'max_backlogs', e.target.value)}
                  inputProps={{ min: 0, max: 20 }}
                  sx={{ ...fieldSx, '& input': { textAlign: 'center', fontSize: 13 } }}
                  fullWidth
                  error={!!fieldErrors[`elig.${sectionKey}.${b}.max_backlogs`]}
                  helperText={entries[b]?.selected ? (fieldErrors[`elig.${sectionKey}.${b}.max_backlogs`] || '') : ''}
                />
              </Grid>
            </Grid>
          ))}
        </Box>
      </Collapse>
    </Paper>
  );
}

export default function EligibilityTab({ formData, updateForm, onNext, onBack, onSaveDraft, fieldErrors = {} }: Props) {
  const [globalCgpa, setGlobalCgpa] = useState('');
  const [globalBacklogs, setGlobalBacklogs] = useState('');
  const [gender, setGender] = useState<string>((formData.gender_filter as string) || 'All');
  const [hsPercent, setHsPercent] = useState('');
  const [phdEnabled, setPhdEnabled] = useState(false);
  const [phdDept, setPhdDept] = useState('');
  const [maEnabled, setMaEnabled] = useState(false);

  const initBranchState = (dbKey: 'btech' | 'mtech' | 'msc' | 'mba', branches: string[]) => {
    const defMap = defaultEntries(branches);
    // 1. Restore from existing eligibility state if navigated back
    if (formData.eligibility && (formData.eligibility as any)[dbKey]) {
      return (formData.eligibility as any)[dbKey];
    }
    // 2. Hydrate from PDF parsed _branches
    let matched = false;
    if (formData._branches) {
      const extractedList: string[] = (formData._branches as any)[dbKey] || [];
      extractedList.forEach(ex => {
        // Case insensitive match since branches might differ slightly
        const match = branches.find(b => b.toLowerCase() === ex.toLowerCase() || b.includes(ex));
        if (match) {
          defMap[match].selected = true;
          if (formData._min_cgpa) defMap[match].min_cgpa = formData._min_cgpa as string;
          matched = true;
        }
      });
    }
    return defMap;
  };

  const [btech, setBtech] = useState<ProgramMap>(() => initBranchState('btech', BTECH_BRANCHES));
  const [mtech, setMtech] = useState<ProgramMap>(() => initBranchState('mtech', MTECH_BRANCHES));
  const [msc, setMsc] = useState<ProgramMap>(() => initBranchState('msc', MSC_BRANCHES));
  const [mba, setMba] = useState<ProgramMap>(() => initBranchState('mba', MBA_BRANCHES));

  // Sync when formData._branches updates while component is already mounted
  useEffect(() => {
    if (!formData.eligibility && formData._branches) {
      setBtech(initBranchState('btech', BTECH_BRANCHES));
      setMtech(initBranchState('mtech', MTECH_BRANCHES));
      setMsc(initBranchState('msc', MSC_BRANCHES));
      setMba(initBranchState('mba', MBA_BRANCHES));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData._branches]);

  const applyGlobal = () => {
    const applyTo = (map: ProgramMap, setMap: (m: ProgramMap) => void) => {
      const updated = { ...map };
      Object.keys(updated).forEach(b => {
        updated[b] = {
          ...updated[b],
          ...(globalCgpa ? { min_cgpa: globalCgpa } : {}),
          ...(globalBacklogs ? { max_backlogs: globalBacklogs } : {}),
        };
      });
      setMap(updated);
    };
    applyTo(btech, setBtech);
    applyTo(mtech, setMtech);
    applyTo(msc, setMsc);
    applyTo(mba, setMba);
  };

  const buildPatch = () => ({
    eligibility: { btech, mtech, msc, mba, phd: phdEnabled ? phdDept : null, ma: maEnabled },
    gender_filter: gender,
    hs_percent: hsPercent,
  });

  const handleNext = () => {
    onNext(buildPatch());
  };

  const handleSaveDraft = () => {
    onSaveDraft?.(buildPatch());
  };

  return (
    <Box>
      {/* Global Settings */}
      <SectionHeader title="Global Eligibility Settings" subtitle="Set a baseline across all selected branches" />
      <Paper elevation={0} sx={{ border: '1px solid #e0e7ff', borderRadius: '14px', p: 2.5, mb: 3, bgcolor: '#f0f4ff' }}>
        <Grid container spacing={2} alignItems="flex-end">
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              fullWidth size="small" label="Global Min. CGPA / CPI"
              type="number" placeholder="e.g. 6.0"
              value={globalCgpa}
              onChange={e => setGlobalCgpa(e.target.value)}
              inputProps={{ min: 0, max: 10, step: 0.1 }}
              sx={fieldSx}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              fullWidth size="small" label="Global Max. Backlogs"
              type="number" placeholder="e.g. 0"
              value={globalBacklogs}
              onChange={e => setGlobalBacklogs(e.target.value)}
              inputProps={{ min: 0 }}
              sx={fieldSx}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <Button
              variant="contained" startIcon={<TuneIcon />}
              onClick={applyGlobal}
              sx={{
                borderRadius: '10px', textTransform: 'none', fontWeight: 700,
                bgcolor: '#7d0000', width: '100%',
                '&:hover': { bgcolor: '#1d3fa0' },
              }}
            >
              Apply to Selected Branches
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Programme Sections */}
      <SectionHeader title="Eligible Programmes & Branches" subtitle="Select all applicable branches and set per-branch criteria" />
      <ProgramSection title="B.Tech / Dual Degree / Int. M.Tech (Admitted through JEE Advanced)" sectionKey="btech" fieldErrors={fieldErrors} branches={BTECH_BRANCHES} entries={btech} onChange={setBtech} color="#7d0000" />
      <ProgramSection title="M.Tech (Admitted through GATE)" sectionKey="mtech" fieldErrors={fieldErrors} branches={MTECH_BRANCHES} entries={mtech} onChange={setMtech} color="#7c3aed" />
      <ProgramSection title="M.Sc / M.Sc.Tech (Admitted through JAM)" sectionKey="msc" fieldErrors={fieldErrors} branches={MSC_BRANCHES} entries={msc} onChange={setMsc} color="#0891b2" />
      <ProgramSection title="MBA (Admitted through CAT)" sectionKey="mba" fieldErrors={fieldErrors} branches={MBA_BRANCHES} entries={mba} onChange={setMba} color="#b45309" />

      {/* Special Programmes */}
      <SectionHeader title="Additional Programmes" />
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Paper elevation={0} sx={{ border: '1px solid rgba(0,0,0,0.08)', borderRadius: '12px', p: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
              <Typography fontWeight={600} fontSize={14}>Ph.D (GATE / NET)</Typography>
              <Switch
                checked={phdEnabled}
                onChange={e => setPhdEnabled(e.target.checked)}
                sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#7d0000' }, '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#7d0000' } }}
              />
            </Box>
            <Collapse in={phdEnabled}>
              <TextField
                fullWidth size="small" label="Specify Department(s)"
                placeholder="e.g. CSE, EE, ME"
                value={phdDept}
                onChange={e => setPhdDept(e.target.value)}
                sx={fieldSx}
              />
            </Collapse>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Paper elevation={0} sx={{ border: '1px solid rgba(0,0,0,0.08)', borderRadius: '12px', p: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography fontWeight={600} fontSize={14}>M.A. Digital Humanities</Typography>
                <Typography variant="caption" color="text.secondary">Interdisciplinary programme</Typography>
              </Box>
              <Switch
                checked={maEnabled}
                onChange={e => setMaEnabled(e.target.checked)}
                sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#7d0000' }, '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#7d0000' } }}
              />
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Other Filters */}
      <SectionHeader title="Additional Filters" />
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            fullWidth size="small" label="Minimum High School Percentage (%)"
            type="number" placeholder="e.g. 60"
            value={hsPercent}
            onChange={e => setHsPercent(e.target.value)}
            inputProps={{ min: 0, max: 100 }}
            sx={fieldSx}
            helperText="Leave blank if not applicable"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <FormControl fullWidth size="small" sx={fieldSx}>
            <InputLabel>Gender Preference</InputLabel>
            <Select value={gender} label="Gender Preference" onChange={e => setGender(e.target.value)}>
              {['All', 'Male only', 'Female only', 'Others'].map(g => (
                <MenuItem key={g} value={g}>{g}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      </Grid>

      {/* Nav */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mt: 4, pt: 3, borderTop: '1px solid #f1f5f9' }}>
        <Button onClick={onBack} variant="outlined"
          sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600, px: 3, borderColor: '#e2e8f0', color: '#64748b' }}>
          ← Previous
        </Button>
        <Box sx={{ display: 'flex', gap: 1.5, ml: 'auto', flexWrap: 'wrap' }}>
          {onSaveDraft && (
            <Button onClick={handleSaveDraft} variant="outlined"
              sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600, px: 3, borderColor: '#cbd5e1', color: '#475569' }}>
              Save draft
            </Button>
          )}
          <Button onClick={handleNext} variant="contained" endIcon={<ArrowForwardIcon />}
            sx={{
              borderRadius: '10px', textTransform: 'none', fontWeight: 700, px: 4,
              background: 'linear-gradient(90deg,#7d0000,#4a0000)',
              boxShadow: '0 4px 14px rgba(30,64,175,0.3)',
            }}>
            Save & Continue
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
