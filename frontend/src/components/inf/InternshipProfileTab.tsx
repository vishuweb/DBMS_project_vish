'use client';

import { useState, useEffect } from 'react';
import {
  Box, Grid, TextField, MenuItem, Typography, Button, Chip, Divider,
  FormControl, InputLabel, Select, ToggleButtonGroup, ToggleButton,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import PdfAutoFillUploader from '@/components/shared/PdfAutoFillUploader';

interface Props {
  formData: Record<string, unknown>;
  updateForm: (data: Record<string, unknown>) => void;
  onNext: () => void;
  onBack: () => void;
}

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const INTERNSHIP_TYPES = ['Summer', 'Winter', 'Year-round', '6 Months'];
const DOMAINS = ['Core Engineering','IT / Software','Analytics / Data Science','Consulting','Finance','Management','Operations','R&D','Others'];

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '10px',
    '&:hover fieldset': { borderColor: '#3b82f6' },
    '&.Mui-focused fieldset': { borderColor: '#1E40AF' },
  },
};

export default function InternshipProfileTab({ formData, updateForm, onNext }: Props) {
  const [skills, setSkills] = useState<string[]>((formData.skills as string[]) || []);
  const [skillInput, setSkillInput] = useState('');
  const [locMode, setLocMode] = useState<string>((formData.location_mode as string) || 'Onsite');
  const [internshipType, setInternshipType] = useState<string>((formData.internship_type as string) || 'Summer');

  // Sync when parent formData updates after PDF auto-fill
  useEffect(() => {
    if (formData.skills) setSkills(formData.skills as string[]);
  }, [formData.skills]);
  useEffect(() => {
    if (formData.location_mode) setLocMode(formData.location_mode as string);
  }, [formData.location_mode]);
  useEffect(() => {
    if (formData.internship_type) setInternshipType(formData.internship_type as string);
  }, [formData.internship_type]);

  const addSkill = () => {
    const s = skillInput.trim();
    if (s && !skills.includes(s)) {
      const updated = [...skills, s];
      setSkills(updated);
      updateForm({ skills: updated });
    }
    setSkillInput('');
  };

  const removeSkill = (s: string) => {
    const updated = skills.filter(x => x !== s);
    setSkills(updated);
    updateForm({ skills: updated });
  };

  const handleSkillKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addSkill(); }
  };

  return (
    <Box>
      {/* Section: Basic Info */}
      <SectionHeader title="Basic Information" />
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 2 }}>
          <FormControl fullWidth sx={fieldSx}>
            <InputLabel>Prefix</InputLabel>
            <Select defaultValue="Mr." label="Prefix" onChange={e => updateForm({ prefix: e.target.value })}>
              {['Mr.','Ms.','Dr.','Prof.'].map(p => <MenuItem key={p} value={p}>{p}</MenuItem>)}
            </Select>
          </FormControl>
        </Grid>
        <Grid size={{ xs: 12, sm: 5 }}>
          <TextField fullWidth label="Contact Person Name" required sx={fieldSx}
            onChange={e => updateForm({ contact_name: e.target.value })} />
        </Grid>
        <Grid size={{ xs: 12, sm: 5 }}>
          <TextField fullWidth label="Internship Role / Designation *" required sx={fieldSx}
            value={(formData.designation as string) || ''}
            onChange={e => updateForm({ designation: e.target.value })} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <FormControl fullWidth sx={fieldSx}>
            <InputLabel>Domain / Function</InputLabel>
            <Select value={(formData.domain as string) || ''} label="Domain / Function" onChange={e => updateForm({ domain: e.target.value })}>
              {DOMAINS.map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
            </Select>
          </FormControl>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth label="Place of Posting" sx={fieldSx}
            value={(formData.place_of_posting as string) || ''}
            onChange={e => updateForm({ place_of_posting: e.target.value })} />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <TextField fullWidth label="Duration (Weeks)" type="number" sx={fieldSx}
            value={(formData.duration_weeks as string) || ''}
            onChange={e => updateForm({ duration_weeks: e.target.value })} />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <FormControl fullWidth sx={fieldSx}>
            <InputLabel>Internship Type</InputLabel>
            <Select value={internshipType} label="Internship Type" onChange={e => { setInternshipType(e.target.value); updateForm({ internship_type: e.target.value }); }}>
              {INTERNSHIP_TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </Select>
          </FormControl>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <TextField fullWidth label="Tentative Start Date" type="date" sx={fieldSx}
             InputLabelProps={{ shrink: true }}
            value={(formData.start_date as string) || ''}
            onChange={e => updateForm({ start_date: e.target.value })} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth label="Expected Interns (Max)" type="number" sx={fieldSx}
            value={(formData.expected_hires as string) || ''}
            onChange={e => updateForm({ expected_hires: e.target.value })} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth label="Minimum Interns" type="number" sx={fieldSx}
            value={(formData.min_hires as string) || ''}
            onChange={e => updateForm({ min_hires: e.target.value })} />
        </Grid>
      </Grid>

      {/* Work Location Mode */}
      <SectionHeader title="Work Location Mode" />
      <Box sx={{ mb: 3 }}>
        <ToggleButtonGroup
          value={locMode} exclusive
          onChange={(_, v) => { if (v) { setLocMode(v); updateForm({ location_mode: v }); } }}
          sx={{ flexWrap: 'wrap', gap: 1 }}
        >
          {['Onsite','Remote','Hybrid'].map(m => (
            <ToggleButton key={m} value={m} sx={{
              borderRadius: '10px !important', border: '1px solid #e2e8f0 !important',
              px: 3, py: 1, fontSize: 13, fontWeight: 600, textTransform: 'none',
              '&.Mui-selected': { bgcolor: '#1E40AF !important', color: '#fff !important', borderColor: '#1E40AF !important' },
            }}>
              {m}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Box>

      {/* Skills */}
      <SectionHeader title="Skill Set Required (Tags)" />
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
          <TextField
            size="small" placeholder="Add a skill and press Enter…"
            value={skillInput}
            onChange={e => setSkillInput(e.target.value)}
            onKeyDown={handleSkillKey}
            sx={{ flex: 1, ...fieldSx }}
          />
          <Button variant="contained" onClick={addSkill} startIcon={<AddIcon />}
            sx={{ borderRadius: '10px', bgcolor: '#1E40AF', textTransform: 'none', px: 2, whiteSpace: 'nowrap' }}>
            Add
          </Button>
        </Box>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {skills.map(s => (
            <Chip key={s} label={s} onDelete={() => removeSkill(s)}
              deleteIcon={<CloseIcon sx={{ fontSize: 14 }} />}
              sx={{ bgcolor: '#eff6ff', color: '#1d4ed8', fontWeight: 600, borderRadius: '8px',
                '& .MuiChip-deleteIcon': { color: '#3b82f6' } }} />
          ))}
          {skills.length === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
              No skills added yet. Type a skill above and press Enter.
            </Typography>
          )}
        </Box>
      </Box>

      {/* PDF Auto-Fill */}
      <SectionHeader title="Auto-Fill from PDF" />
      <Box sx={{ mb: 3 }}>
        <PdfAutoFillUploader formType="inf" onParsed={updateForm} />
      </Box>

      {/* Internship Description */}
      <SectionHeader title="Internship Description" />
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline minRows={5} label="Internship Description (roles & responsibilities)" sx={fieldSx}
            value={(formData.job_description as string) || ''}
            onChange={e => updateForm({ job_description: e.target.value })} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline minRows={3} label="Additional Info (optional)" sx={fieldSx}
            value={(formData.additional_info as string) || ''}
            onChange={e => updateForm({ additional_info: e.target.value })} />
        </Grid>
      </Grid>

      <NavButtons onNext={onNext} isFirst />
    </Box>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
      <Box sx={{ width: 4, height: 20, bgcolor: '#1E40AF', borderRadius: '2px' }} />
      <Typography fontWeight={700} fontSize={15} color="#1e293b">{title}</Typography>
      <Divider sx={{ flex: 1 }} />
    </Box>
  );
}

function NavButtons({ onNext, onBack, isFirst, isLast }: { onNext?: () => void; onBack?: () => void; isFirst?: boolean; isLast?: boolean }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4, pt: 3, borderTop: '1px solid #f1f5f9' }}>
      {!isFirst ? (
        <Button onClick={onBack} variant="outlined"
          sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600, px: 3, borderColor: '#e2e8f0', color: '#64748b' }}>
          ← Previous
        </Button>
      ) : <Box />}
      {!isLast && (
        <Button onClick={onNext} variant="contained" endIcon={<ArrowForwardIcon />}
          sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700, px: 4,
            background: 'linear-gradient(90deg,#1E40AF,#2563eb)',
            boxShadow: '0 4px 14px rgba(30,64,175,0.3)' }}>
          Save & Continue
        </Button>
      )}
    </Box>
  );
}
