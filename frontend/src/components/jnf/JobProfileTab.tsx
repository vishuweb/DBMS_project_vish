'use client';

import { useState, useEffect } from 'react';
import {
  Box, Grid, TextField, MenuItem, Typography, Button, Chip, Divider,
  FormControl, InputLabel, Select, ToggleButtonGroup, ToggleButton,
  FormHelperText, Autocomplete
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import PdfAutoFillUploader from '@/components/shared/PdfAutoFillUploader';
import { COUNTRIES } from '@/lib/countries';

interface Props {
  formData: Record<string, unknown>;
  updateForm: (data: Record<string, unknown>) => void;
  /** Pass optional patch when leaving step (merged in parent before validate). */
  onNext: (patch?: Record<string, unknown>) => void | Promise<void>;
  onBack: () => void;
  onSaveDraft?: (patch?: Record<string, unknown>) => void | Promise<void>;
  fieldErrors?: Record<string, string>;
}

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const JOB_TYPES = ['Full-time','Internship (6 months)','Internship (Summer)'];
const DOMAINS = ['Core Engineering','IT / Software','Analytics / Data Science','Consulting','Finance','Management','Operations','R&D','Others'];

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '10px',
    '&:hover fieldset': { borderColor: '#8A0303' },
    '&.Mui-focused fieldset': { borderColor: '#7d0000' },
  },
};

export default function JobProfileTab({ formData, updateForm, onNext, onSaveDraft, fieldErrors = {} }: Props) {
  const [skills, setSkills] = useState<string[]>((formData.skills as string[]) || []);
  const [skillInput, setSkillInput] = useState('');
  const [locMode, setLocMode] = useState<string>((formData.location_mode as string) || 'Onsite');
  const [jobType, setJobType] = useState<string>((formData.job_type as string) || 'Full-time');

  // Sync skills + locMode when parent formData changes (e.g. after PDF auto-fill)
  useEffect(() => {
    if (formData.skills) setSkills(formData.skills as string[]);
  }, [formData.skills]);
  useEffect(() => {
    if (formData.location_mode) setLocMode(formData.location_mode as string);
  }, [formData.location_mode]);
  useEffect(() => {
    if (formData.job_type) setJobType(formData.job_type as string);
  }, [formData.job_type]);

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

  const buildPatch = (): Record<string, unknown> => ({
    prefix: (formData.prefix as string) || 'Mr.',
    contact_name: formData.contact_name,
    job_title: formData.job_title,
    designation: formData.designation,
    domain: formData.domain,
    place_of_posting: formData.place_of_posting,
    joining_month: formData.joining_month,
    job_type: jobType,
    location_mode: locMode,
    skills,
    job_description: formData.job_description,
    additional_info: formData.additional_info,
    bond_details: formData.bond_details,
    registration_link: formData.registration_link,
    onboarding: formData.onboarding,
    contact_email: formData.contact_email,
    contact_phone_code: formData.contact_phone_code,
    contact_phone: formData.contact_phone,
    expected_hires: formData.expected_hires,
    min_hires: formData.min_hires,
  });

  return (
    <Box>
      {/* Section: Basic Info */}
      <SectionHeader title="Basic Information" />
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 2 }}>
          <FormControl fullWidth sx={fieldSx} error={!!fieldErrors.prefix}>
            <InputLabel>Prefix</InputLabel>
            <Select
              value={(formData.prefix as string) || 'Mr.'}
              label="Prefix"
              onChange={e => updateForm({ prefix: e.target.value })}
            >
              {['Mr.','Ms.','Dr.','Prof.'].map(p => <MenuItem key={p} value={p}>{p}</MenuItem>)}
            </Select>
            {fieldErrors.prefix ? <FormHelperText>{fieldErrors.prefix}</FormHelperText> : null}
          </FormControl>
        </Grid>
        <Grid size={{ xs: 12, sm: 5 }}>
          <TextField fullWidth label="Contact Person Name" required sx={fieldSx}
            value={(formData.contact_name as string) || ''}
            onChange={e => updateForm({ contact_name: e.target.value })}
            error={!!fieldErrors.contact_name}
            helperText={fieldErrors.contact_name || ''}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 5 }}>
          <TextField fullWidth label="Job Title / Post Name *" required sx={fieldSx}
            value={(formData.job_title as string) || ''}
            onChange={e => updateForm({ job_title: e.target.value })}
            error={!!fieldErrors.job_title}
            helperText={fieldErrors.job_title || ''}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth label="Job Designation (Formal Title)" sx={fieldSx}
            value={(formData.designation as string) || ''}
            onChange={e => updateForm({ designation: e.target.value })} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <FormControl fullWidth sx={fieldSx} error={!!fieldErrors.domain}>
            <InputLabel>Domain / Function</InputLabel>
            <Select value={(formData.domain as string) || ''} label="Domain / Function" onChange={e => updateForm({ domain: e.target.value })}>
              {DOMAINS.map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
            </Select>
            {fieldErrors.domain ? <FormHelperText>{fieldErrors.domain}</FormHelperText> : null}
          </FormControl>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <TextField fullWidth label="Place of Posting" sx={fieldSx}
            value={(formData.place_of_posting as string) || ''}
            onChange={e => updateForm({ place_of_posting: e.target.value })}
            error={!!fieldErrors.place_of_posting}
            helperText={fieldErrors.place_of_posting || ''}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <FormControl fullWidth sx={fieldSx} error={!!fieldErrors.joining_month}>
            <InputLabel>Tentative Joining Month</InputLabel>
            <Select value={(formData.joining_month as string) || ''} label="Tentative Joining Month" onChange={e => updateForm({ joining_month: e.target.value })}>
              {MONTHS.map(m => <MenuItem key={m} value={m}>{m}</MenuItem>)}
            </Select>
            {fieldErrors.joining_month ? <FormHelperText>{fieldErrors.joining_month}</FormHelperText> : null}
          </FormControl>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <FormControl fullWidth sx={fieldSx} error={!!fieldErrors.job_type}>
            <InputLabel>Job Type</InputLabel>
            <Select value={jobType} label="Job Type" onChange={e => { setJobType(e.target.value); updateForm({ job_type: e.target.value }); }}>
              {JOB_TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </Select>
            {fieldErrors.job_type ? <FormHelperText>{fieldErrors.job_type}</FormHelperText> : null}
          </FormControl>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth label="Expected Hires" type="number" sx={fieldSx}
            value={(formData.expected_hires as string) || ''}
            onChange={e => updateForm({ expected_hires: e.target.value })} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth label="Minimum Hires" type="number" sx={fieldSx}
            value={(formData.min_hires as string) || ''}
            onChange={e => updateForm({ min_hires: e.target.value })} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth label="Contact Email (optional)" type="email" sx={fieldSx}
            value={(formData.contact_email as string) || ''}
            onChange={e => updateForm({ contact_email: e.target.value })}
            error={!!fieldErrors.contact_email}
            helperText={fieldErrors.contact_email || ''}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Autocomplete
              options={COUNTRIES}
              getOptionLabel={(option) => option.code}
              isOptionEqualToValue={(option, value) => option.name === value.name}
              filterOptions={(options, { inputValue }) => {
                const q = inputValue.toLowerCase();
                return options.filter(o => o.name.toLowerCase().includes(q) || o.code.includes(q));
              }}
              renderOption={(props, option) => {
                const { key, ...rest } = props as any;
                return (
                  <li key={option.name} {...rest}>
                    {option.name} ({option.code})
                  </li>
                );
              }}
              slotProps={{ paper: { sx: { width: 'max-content', minWidth: '100%' } } }}
              value={COUNTRIES.find(c => c.code === (formData.contact_phone_code as string)) || COUNTRIES.find(c => c.code === '+91') || undefined}
              onChange={(e, newValue) => updateForm({ contact_phone_code: newValue ? newValue.code : '+91' })}
              disableClearable
              sx={{ minWidth: 160 }}
              renderInput={(params) => <TextField {...params} label="Code" sx={fieldSx} />}
            />
            <TextField fullWidth label="Contact Phone (optional)" sx={fieldSx}
              value={(formData.contact_phone as string) || ''}
              onChange={e => updateForm({ contact_phone: e.target.value.replace(/\D/g, '').slice(0, 14) })}
              error={!!fieldErrors.contact_phone}
              helperText={fieldErrors.contact_phone || ''}
            />
          </Box>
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
          {['Onsite','Remote','Hybrid','Touring'].map(m => (
            <ToggleButton key={m} value={m} sx={{
              borderRadius: '10px !important', border: '1px solid #e2e8f0 !important',
              px: 3, py: 1, fontSize: 13, fontWeight: 600, textTransform: 'none',
              '&.Mui-selected': { bgcolor: '#7d0000 !important', color: '#fff !important', borderColor: '#7d0000 !important' },
            }}>
              {m}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        {fieldErrors.location_mode ? (
          <Typography variant="caption" color="error" sx={{ display: 'block', mt: 1 }}>
            {fieldErrors.location_mode}
          </Typography>
        ) : null}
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
            sx={{ borderRadius: '10px', bgcolor: '#7d0000', textTransform: 'none', px: 2, whiteSpace: 'nowrap' }}>
            Add
          </Button>
        </Box>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {skills.map(s => (
            <Chip key={s} label={s} onDelete={() => removeSkill(s)}
              deleteIcon={<CloseIcon sx={{ fontSize: 14 }} />}
              sx={{ bgcolor: '#fdf2f2', color: '#1d4ed8', fontWeight: 600, borderRadius: '8px',
                '& .MuiChip-deleteIcon': { color: '#8A0303' } }} />
          ))}
          {skills.length === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
              No skills added yet. Type a skill above and press Enter.
            </Typography>
          )}
          {fieldErrors.skills ? (
            <Typography variant="caption" color="error" sx={{ display: 'block', mt: 1 }}>
              {fieldErrors.skills}
            </Typography>
          ) : null}
        </Box>
      </Box>

      {/* PDF Auto-Fill */}
      <SectionHeader title="Auto-Fill from PDF" />
      <Box sx={{ mb: 3 }}>
        <PdfAutoFillUploader formType="jnf" onParsed={updateForm} />
      </Box>

      {/* Job Description */}
      <SectionHeader title="Job Description" />
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline minRows={5} label="Job Description (roles & responsibilities)" sx={fieldSx}
            value={(formData.job_description as string) || ''}
            onChange={e => updateForm({ job_description: e.target.value })}
            error={!!fieldErrors.job_description}
            helperText={fieldErrors.job_description || ''}
          />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline minRows={3} label="Additional Job Info (optional)" sx={fieldSx}
            value={(formData.additional_info as string) || ''}
            onChange={e => updateForm({ additional_info: e.target.value })} />
        </Grid>
      </Grid>

      {/* Bond & Registration */}
      <SectionHeader title="Bond & Registration" />
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth multiline minRows={2} label="Bond Details (if any)" placeholder="e.g. 2-year bond, ₹2 lakhs penalty" sx={fieldSx}
            value={(formData.bond_details as string) || ''}
            onChange={e => updateForm({ bond_details: e.target.value })} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth label="Registration Link (optional)" placeholder="https://company.com/apply" sx={fieldSx}
            value={(formData.registration_link as string) || ''}
            onChange={e => updateForm({ registration_link: e.target.value })} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline minRows={2} label="Onboarding to company" required sx={fieldSx}
            value={(formData.onboarding as string) || ''}
            onChange={e => updateForm({ onboarding: e.target.value })}
            error={!!fieldErrors.onboarding}
            helperText={fieldErrors.onboarding || ''}
          />
        </Grid>
      </Grid>

      <NavButtons onNext={() => onNext(buildPatch())} onSaveDraft={() => onSaveDraft?.(buildPatch())} isFirst />
    </Box>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
      <Box sx={{ width: 4, height: 20, bgcolor: '#7d0000', borderRadius: '2px' }} />
      <Typography fontWeight={700} fontSize={15} color="#1e293b">{title}</Typography>
      <Divider sx={{ flex: 1 }} />
    </Box>
  );
}

function NavButtons({
  onNext, onSaveDraft, onBack, isFirst, isLast,
}: {
  onNext?: () => void | Promise<void>;
  onSaveDraft?: () => void | Promise<void>;
  onBack?: () => void;
  isFirst?: boolean;
  isLast?: boolean;
}) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mt: 4, pt: 3, borderTop: '1px solid #f1f5f9' }}>
      {!isFirst ? (
        <Button onClick={onBack} variant="outlined"
          sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600, px: 3, borderColor: '#e2e8f0', color: '#64748b' }}>
          ← Previous
        </Button>
      ) : <Box />}
      <Box sx={{ display: 'flex', gap: 1.5, ml: 'auto', flexWrap: 'wrap' }}>
        {onSaveDraft && (
          <Button onClick={() => onSaveDraft()} variant="outlined"
            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600, px: 3, borderColor: '#cbd5e1', color: '#475569' }}>
            Save draft
          </Button>
        )}
        {!isLast && (
          <Button onClick={() => onNext?.()} variant="contained" endIcon={<ArrowForwardIcon />}
            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700, px: 4,
              background: 'linear-gradient(90deg,#7d0000,#4a0000)',
              boxShadow: '0 4px 14px rgba(30,64,175,0.3)' }}>
            Save & Continue
          </Button>
        )}
      </Box>
    </Box>
  );
}
