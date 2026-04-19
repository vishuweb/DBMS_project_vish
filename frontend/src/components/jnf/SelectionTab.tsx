'use client';

import { useState } from 'react';
import {
  Box, Grid, TextField, Typography, Button, Divider, Paper,
  FormControl, InputLabel, Select, MenuItem, Switch, Collapse,
  Chip, IconButton,
} from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';

interface Props {
  formData: Record<string, unknown>;
  updateForm: (data: Record<string, unknown>) => void;
  onNext: (patch?: Record<string, unknown>) => void | Promise<void>;
  onBack: () => void;
  onSaveDraft?: (patch?: Record<string, unknown>) => void | Promise<void>;
  fieldErrors?: Record<string, string>;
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

const MODE_OPTIONS = ['Online', 'Offline', 'Hybrid'];
const INTERVIEW_MODE_OPTIONS = ['On-Campus', 'Telephonic', 'Video Conferencing'];
const TEST_TYPE_OPTIONS = ['Aptitude', 'Technical', 'Written', 'Coding', 'Case Study', 'Other'];

interface TestRound { type: string; mode: string; duration: string; description: string; }
interface InterviewRound { type: string; mode: string; duration: string; description: string; }

function StageToggleRow({
  label, enabled, onToggle, children,
}: { label: string; enabled: boolean; onToggle: () => void; children?: React.ReactNode; }) {
  return (
    <Paper elevation={0} sx={{
      border: '1px solid', mb: 2, overflow: 'hidden',
      borderColor: enabled ? '#7d000040' : 'rgba(0,0,0,0.08)',
      borderRadius: '12px',
      bgcolor: enabled ? '#f0f4ff' : 'transparent',
      transition: 'all 0.2s',
    }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2.5, py: 1.8 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: enabled ? '#7d0000' : '#cbd5e1', transition: 'background 0.2s' }} />
          <Typography fontWeight={600} fontSize={14} color={enabled ? '#1e293b' : '#94a3b8'}>{label}</Typography>
          {enabled && <Chip label="Included" size="small" sx={{ bgcolor: '#7d0000', color: '#fff', fontWeight: 700, fontSize: 10, height: 18 }} />}
        </Box>
        <Switch
          checked={enabled} onChange={onToggle}
          sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#7d0000' }, '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#7d0000' } }}
        />
      </Box>
      <Collapse in={enabled}>
        <Divider />
        <Box sx={{ px: 2.5, py: 2 }}>{children}</Box>
      </Collapse>
    </Paper>
  );
}

function TestRoundCard({
  index, round, onChange, onRemove, isInterview = false,
}: { index: number; round: TestRound | InterviewRound; onChange: (r: TestRound | InterviewRound) => void; onRemove: () => void; isInterview?: boolean; }) {
  return (
    <Paper elevation={0} sx={{ border: '1px solid rgba(0,0,0,0.1)', borderRadius: '12px', p: 2, mb: 1.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
        <Chip label={`Round ${index + 1}`} size="small" sx={{ bgcolor: '#fdf2f2', color: '#1d4ed8', fontWeight: 700, fontSize: 11 }} />
        <IconButton size="small" onClick={onRemove} sx={{ color: '#ef4444', '&:hover': { bgcolor: '#fef2f2' } }}>
          <RemoveIcon fontSize="small" />
        </IconButton>
      </Box>
      <Grid container spacing={1.5}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <FormControl fullWidth size="small" sx={fieldSx}>
            <InputLabel>{isInterview ? 'Interview Type' : 'Test Type'}</InputLabel>
            <Select
              value={round.type}
              label={isInterview ? 'Interview Type' : 'Test Type'}
              onChange={e => onChange({ ...round, type: e.target.value })}
            >
              {(isInterview
                ? ['Technical', 'Personal / HR', 'Managerial', 'Case-based', 'Behavioural']
                : TEST_TYPE_OPTIONS
              ).map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </Select>
          </FormControl>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <FormControl fullWidth size="small" sx={fieldSx}>
            <InputLabel>Mode</InputLabel>
            <Select
              value={round.mode} label="Mode"
              onChange={e => onChange({ ...round, mode: e.target.value })}
            >
              {(isInterview ? INTERVIEW_MODE_OPTIONS : MODE_OPTIONS).map(m => (
                <MenuItem key={m} value={m}>{m}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <TextField
            fullWidth size="small" label="Duration (minutes)" type="number" placeholder="e.g. 60"
            value={round.duration} onChange={e => onChange({ ...round, duration: e.target.value })} sx={fieldSx}
          />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField
            fullWidth size="small" label="Description / Notes (optional)"
            placeholder="Any specific details about this round"
            value={round.description} onChange={e => onChange({ ...round, description: e.target.value })} sx={fieldSx}
          />
        </Grid>
      </Grid>
    </Paper>
  );
}

const defaultTestRound = (): TestRound => ({ type: 'Aptitude', mode: 'Online', duration: '', description: '' });
const defaultInterviewRound = (): InterviewRound => ({ type: 'Technical', mode: 'On-Campus', duration: '', description: '' });

export default function SelectionTab({ formData, updateForm, onNext, onBack, onSaveDraft, fieldErrors = {} }: Props) {
  const STAGE_KEYS = [
    'Pre-Placement Talk (PPT)',
    'Resume Shortlisting',
    'Online / Written Test',
    'Group Discussion',
    'Technical Interview',
    'Personal / HR Interview',
  ];

  const [stages, setStages] = useState<Record<string, boolean>>(
    Object.fromEntries(STAGE_KEYS.map((s, i) => [s, i < 3]))
  );
  const [pptMode, setPptMode] = useState('Online');
  const [resumeShortlistBasis, setResumeShortlistBasis] = useState('');
  const [testRounds, setTestRounds] = useState<TestRound[]>([defaultTestRound()]);
  const [interviewRounds, setInterviewRounds] = useState<InterviewRound[]>([defaultInterviewRound()]);
  const [gdMode, setGdMode] = useState('Offline');
  const [gdDuration, setGdDuration] = useState('');
  const [psychometric, setPsychometric] = useState(false);
  const [medicalTest, setMedicalTest] = useState(false);
  const [teamMembers, setTeamMembers] = useState('');
  const [roomsRequired, setRoomsRequired] = useState('');

  const toggleStage = (s: string) => setStages(prev => ({ ...prev, [s]: !prev[s] }));
  const addTestRound = () => { if (testRounds.length < 10) setTestRounds(prev => [...prev, defaultTestRound()]); };
  const removeTestRound = (i: number) => setTestRounds(prev => prev.filter((_, idx) => idx !== i));
  const updateTestRound = (i: number, r: TestRound) => setTestRounds(prev => prev.map((x, idx) => idx === i ? r : x));
  const addInterviewRound = () => { if (interviewRounds.length < 10) setInterviewRounds(prev => [...prev, defaultInterviewRound()]); };
  const removeInterviewRound = (i: number) => setInterviewRounds(prev => prev.filter((_, idx) => idx !== i));
  const updateInterviewRound = (i: number, r: InterviewRound) => setInterviewRounds(prev => prev.map((x, idx) => idx === i ? r : x));

  const buildPatch = () => ({
    selection: {
      stages, ppt_mode: pptMode, resume_shortlist_basis: resumeShortlistBasis,
      test_rounds: testRounds, interview_rounds: interviewRounds,
      gd_mode: gdMode, gd_duration: gdDuration,
      psychometric_test: psychometric, medical_test: medicalTest,
      team_members: teamMembers, rooms_required: roomsRequired,
    },
  });

  const handleNext = () => {
    onNext(buildPatch());
  };

  const handleSaveDraft = () => {
    onSaveDraft?.(buildPatch());
  };

  return (
    <Box>
      <SectionHeader title="Recruitment Stages" subtitle="Enable / disable stages applicable to your process" />
      {fieldErrors['selection.stages'] ? (
        <Typography variant="caption" color="error" sx={{ display: 'block', mb: 2 }}>
          {fieldErrors['selection.stages']}
        </Typography>
      ) : null}

      {/* PPT */}
      <StageToggleRow label="Pre-Placement Talk (PPT)" enabled={stages['Pre-Placement Talk (PPT)']} onToggle={() => toggleStage('Pre-Placement Talk (PPT)')}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <FormControl fullWidth size="small" sx={fieldSx}>
              <InputLabel>PPT Mode</InputLabel>
              <Select value={pptMode} label="PPT Mode" onChange={e => setPptMode(e.target.value)}>
                {MODE_OPTIONS.map(m => <MenuItem key={m} value={m}>{m}</MenuItem>)}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </StageToggleRow>

      {/* Resume Shortlisting */}
      <StageToggleRow label="Resume Shortlisting" enabled={stages['Resume Shortlisting']} onToggle={() => toggleStage('Resume Shortlisting')}>
        <TextField
          fullWidth size="small" label="Shortlisting Basis / Criteria"
          placeholder="e.g. CGPA > 7.0, relevant internships, projects in ML"
          value={resumeShortlistBasis} onChange={e => setResumeShortlistBasis(e.target.value)} sx={fieldSx}
        />
      </StageToggleRow>

      {/* Online Test */}
      <StageToggleRow label="Online / Written Test" enabled={stages['Online / Written Test']} onToggle={() => toggleStage('Online / Written Test')}>
        {testRounds.map((r, i) => (
          <TestRoundCard key={i} index={i} round={r} onChange={r2 => updateTestRound(i, r2 as TestRound)} onRemove={() => removeTestRound(i)} />
        ))}
        {testRounds.length < 10 && (
          <Button size="small" startIcon={<AddIcon />} onClick={addTestRound}
            sx={{ textTransform: 'none', fontWeight: 600, color: '#7d0000', mt: 0.5 }}>
            Add Test Round ({testRounds.length}/10)
          </Button>
        )}
      </StageToggleRow>

      {/* Group Discussion */}
      <StageToggleRow label="Group Discussion" enabled={stages['Group Discussion']} onToggle={() => toggleStage('Group Discussion')}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <FormControl fullWidth size="small" sx={fieldSx}>
              <InputLabel>GD Mode</InputLabel>
              <Select value={gdMode} label="GD Mode" onChange={e => setGdMode(e.target.value)}>
                {MODE_OPTIONS.map(m => <MenuItem key={m} value={m}>{m}</MenuItem>)}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField fullWidth size="small" label="GD Duration (minutes)" type="number" placeholder="e.g. 20"
              value={gdDuration} onChange={e => setGdDuration(e.target.value)} sx={fieldSx} />
          </Grid>
        </Grid>
      </StageToggleRow>

      {/* Technical Interview */}
      <StageToggleRow label="Technical Interview" enabled={stages['Technical Interview']} onToggle={() => toggleStage('Technical Interview')}>
        {interviewRounds.map((r, i) => (
          <TestRoundCard key={i} index={i} round={r} onChange={r2 => updateInterviewRound(i, r2 as InterviewRound)} onRemove={() => removeInterviewRound(i)} isInterview />
        ))}
        {interviewRounds.length < 10 && (
          <Button size="small" startIcon={<AddIcon />} onClick={addInterviewRound}
            sx={{ textTransform: 'none', fontWeight: 600, color: '#7c3aed', mt: 0.5 }}>
            Add Interview Round ({interviewRounds.length}/10)
          </Button>
        )}
      </StageToggleRow>

      {/* HR Interview */}
      <StageToggleRow label="Personal / HR Interview" enabled={stages['Personal / HR Interview']} onToggle={() => toggleStage('Personal / HR Interview')}>
        <Typography variant="body2" color="text.secondary" fontSize={13}>
          Final round with HR / Management. Specific details can be added under Technical Interview rounds above.
        </Typography>
      </StageToggleRow>

      {/* Special Tests */}
      <SectionHeader title="Special Assessment Tests" />
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Paper elevation={0} sx={{
            border: '1px solid', borderRadius: '12px', px: 2.5, py: 2,
            borderColor: psychometric ? '#7d000040' : 'rgba(0,0,0,0.08)',
            bgcolor: psychometric ? '#f0f4ff' : 'transparent', transition: 'all 0.2s',
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography fontWeight={600} fontSize={14}>Psychometric Test</Typography>
                <Typography variant="caption" color="text.secondary">Personality / behavioural assessment</Typography>
              </Box>
              <Switch checked={psychometric} onChange={e => setPsychometric(e.target.checked)}
                sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#7d0000' }, '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#7d0000' } }} />
            </Box>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Paper elevation={0} sx={{
            border: '1px solid', borderRadius: '12px', px: 2.5, py: 2,
            borderColor: medicalTest ? '#16a34a40' : 'rgba(0,0,0,0.08)',
            bgcolor: medicalTest ? '#f0fdf4' : 'transparent', transition: 'all 0.2s',
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography fontWeight={600} fontSize={14}>Medical Test</Typography>
                <Typography variant="caption" color="text.secondary">Required before offer letter issuance</Typography>
              </Box>
              <Switch checked={medicalTest} onChange={e => setMedicalTest(e.target.checked)}
                sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#16a34a' }, '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#16a34a' } }} />
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Infra */}
      <SectionHeader title="Infrastructure Requirements" subtitle="Campus resources needed for on-site rounds" />
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            fullWidth size="small" label="Expected Company Team Members" type="number" placeholder="e.g. 5"
            value={teamMembers} onChange={e => setTeamMembers(e.target.value)}
            sx={fieldSx}
            error={!!fieldErrors['selection.team_members']}
            helperText={fieldErrors['selection.team_members'] || 'Number of recruiters visiting campus'}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            fullWidth size="small" label="Interview / Test Rooms Required" type="number" placeholder="e.g. 3"
            value={roomsRequired} onChange={e => setRoomsRequired(e.target.value)}
            sx={fieldSx}
            error={!!fieldErrors['selection.rooms_required']}
            helperText={fieldErrors['selection.rooms_required'] || 'Number of rooms needed on campus'}
          />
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
            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700, px: 4, background: 'linear-gradient(90deg,#7d0000,#4a0000)', boxShadow: '0 4px 14px rgba(30,64,175,0.3)' }}>
            Save & Continue
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
