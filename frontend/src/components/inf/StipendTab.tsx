'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Box, Grid, TextField, Typography, Button, Divider, Paper,
  FormControl, InputLabel, Select, MenuItem, Switch, Collapse,
  Table, TableHead, TableBody, TableRow, TableCell,
  InputAdornment, FormHelperText,
} from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

interface Props {
  formData: Record<string, unknown>;
  updateForm: (data: Record<string, unknown>) => void;
  onNext?: (patch?: Record<string, unknown>) => void | Promise<void>;
  onBack: () => void;
  onSaveDraft?: (patch?: Record<string, unknown>) => void | Promise<void>;
  fieldErrors?: Record<string, string>;
}

const CURRENCIES = ['INR (₹)', 'USD ($)', 'EUR (€)'];
const CURRENCY_SYMBOL: Record<string, string> = { 'INR (₹)': '₹', 'USD ($)': '$', 'EUR (€)': '€' };
const PROGRAMME_ROWS = ['UG (B.Tech/Dual)', 'PG - M.Tech', 'PG - M.Sc', 'MBA'];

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

interface StipendRow { monthly_stipend: string; total_stipend: string; }

const emptyRows = (): Record<string, StipendRow> =>
  Object.fromEntries(PROGRAMME_ROWS.map(r => [r, { monthly_stipend: '', total_stipend: '' }]));

export default function StipendTab({ formData, updateForm, onNext, onBack, onSaveDraft, fieldErrors = {} }: Props) {
  const [currency, setCurrency] = useState('INR (₹)');
  const [sameForAll, setSameForAll] = useState(true);
  const [ppoAvailable, setPpoAvailable] = useState(false);
  const [ppoDetails, setPpoDetails] = useState('');
  const [ppoCtc, setPpoCtc] = useState('');
  const [stipendMonthly, setStipendMonthly] = useState('');
  const [stipendBreakup, setStipendBreakup] = useState('');
  const [rows, setRows] = useState<Record<string, StipendRow>>(emptyRows());

  const stipendSnapshot = JSON.stringify(formData.stipend ?? null);

  useEffect(() => {
    try {
      const raw = stipendSnapshot ? JSON.parse(stipendSnapshot) : null;
      if (!raw || typeof raw !== 'object') return;
      const s = raw as Record<string, unknown>;
      if (typeof s.currency === 'string') setCurrency(s.currency);
      if (typeof s.same_for_all === 'boolean') setSameForAll(s.same_for_all);
      if (typeof s.ppo_available === 'boolean') setPpoAvailable(s.ppo_available);
      if (typeof s.ppo_details === 'string') setPpoDetails(s.ppo_details);
      if (typeof s.ppo_ctc === 'string') setPpoCtc(s.ppo_ctc);
      if (typeof s.stipend_monthly === 'string') setStipendMonthly(s.stipend_monthly);
      if (typeof s.stipend_breakup === 'string') setStipendBreakup(s.stipend_breakup);
      const r = s.rows as Record<string, StipendRow> | undefined;
      if (r && typeof r === 'object') {
        const next = emptyRows();
        if (r.all) {
          next['UG (B.Tech/Dual)'] = { ...next['UG (B.Tech/Dual)'], ...r.all };
        }
        for (const p of PROGRAMME_ROWS) {
          if (r[p]) next[p] = { ...next[p], ...r[p] };
        }
        setRows(next);
      }
    } catch { /* ignore */ }
  }, [stipendSnapshot]);

  const sym = CURRENCY_SYMBOL[currency] || '₹';

  const updateRow = (prog: string, field: keyof StipendRow, val: string) => {
    setRows(prev => ({ ...prev, [prog]: { ...prev[prog], [field]: val } }));
  };

  const buildPatch = useCallback((): Record<string, unknown> => ({
    stipend: {
      currency,
      same_for_all: sameForAll,
      rows: sameForAll ? { all: rows['UG (B.Tech/Dual)'] } : rows,
      stipend_monthly: stipendMonthly,
      stipend_breakup: stipendBreakup,
      ppo_available: ppoAvailable,
      ppo_details: ppoDetails,
      ppo_ctc: ppoCtc,
    },
  }), [currency, sameForAll, rows, stipendMonthly, stipendBreakup, ppoAvailable, ppoDetails, ppoCtc]);

  const handleContinue = () => {
    const patch = buildPatch();
    updateForm(patch);
    onNext?.(patch);
  };

  const handleSaveDraft = () => {
    const patch = buildPatch();
    updateForm(patch);
    onSaveDraft?.(patch);
  };

  return (
    <Box>
      <SectionHeader title="Stipend Structure Settings" />
      <Grid container spacing={2} alignItems="center" sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <FormControl fullWidth size="small" sx={fieldSx} error={!!fieldErrors['stipend.currency']}>
            <InputLabel>Currency</InputLabel>
            <Select value={currency} label="Currency" onChange={e => setCurrency(e.target.value)}>
              {CURRENCIES.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
            </Select>
            {fieldErrors['stipend.currency'] ? <FormHelperText>{fieldErrors['stipend.currency']}</FormHelperText> : null}
          </FormControl>
        </Grid>
        <Grid size={{ xs: 12, sm: 8 }}>
          <Paper elevation={0} sx={{ border: '1px solid #e0e7ff', borderRadius: '12px', px: 2.5, py: 1.5, bgcolor: '#f0f4ff', display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography fontSize={13} fontWeight={500} color="#1e293b">
              Same stipend structure for all programmes?
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 'auto' }}>
              <Typography variant="caption" color={!sameForAll ? '#7d0000' : 'text.secondary'} fontWeight={600}>Per Programme</Typography>
              <Switch
                checked={sameForAll}
                onChange={e => setSameForAll(e.target.checked)}
                sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#7d0000' }, '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#7d0000' } }}
              />
              <Typography variant="caption" color={sameForAll ? '#7d0000' : 'text.secondary'} fontWeight={600}>Same for All</Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      <SectionHeader title="Stipend Breakdown" subtitle={`Enter amounts in ${currency}`} />
      <Paper elevation={0} sx={{ border: '1px solid rgba(0,0,0,0.08)', borderRadius: '14px', overflow: 'hidden', mb: 3 }}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: '#f8fafc' }}>
              {['Programme', 'Monthly Stipend', 'Total Stipend (Optional)'].map(h => (
                <TableCell key={h} align={h === 'Programme' ? 'left' : 'right'}
                  sx={{ fontWeight: 700, fontSize: 12, color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  {h}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {(sameForAll ? ['UG (B.Tech/Dual)'] : PROGRAMME_ROWS).map(prog => {
              const errKey = sameForAll
                ? 'stipend.row.all.monthly_stipend'
                : `stipend.row.${prog}.monthly_stipend`;
              const err = fieldErrors[errKey];
              return (
                <TableRow key={prog} sx={{ '& td': { py: 1.5 }, '&:hover': { bgcolor: '#f8faff' } }}>
                  <TableCell>
                    <Typography fontSize={13} fontWeight={600} color="#1e293b">
                      {sameForAll ? 'All Programmes' : prog}
                    </Typography>
                  </TableCell>
                  {(['monthly_stipend', 'total_stipend'] as const).map(field => (
                    <TableCell key={field} align="right" sx={{ width: 180, verticalAlign: 'top' }}>
                      <TextField
                        size="small" type="number" placeholder="0.00"
                        value={rows[prog]?.[field] || ''}
                        onChange={e => updateRow(prog, field, e.target.value)}
                        error={field === 'monthly_stipend' && !!err}
                        helperText={field === 'monthly_stipend' ? err || '' : ''}
                        InputProps={{ startAdornment: <InputAdornment position="start"><Typography fontSize={13} color="text.secondary">{sym}</Typography></InputAdornment> }}
                        sx={{ ...fieldSx, '& input': { textAlign: 'right', fontSize: 13 }, width: 160 }}
                      />
                    </TableCell>
                  ))}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Paper>

      <SectionHeader title="Stipend Breakup & Base" />
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            fullWidth size="small" label={`Base Monthly Stipend in ${currency}`} type="number"
            value={stipendMonthly} onChange={e => setStipendMonthly(e.target.value)}
            InputProps={{ startAdornment: <InputAdornment position="start">{sym}</InputAdornment> }}
            sx={fieldSx}
            error={!!fieldErrors['stipend.stipend_monthly']}
            helperText={fieldErrors['stipend.stipend_monthly'] || ''}
          />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField
            fullWidth multiline minRows={3} label="Stipend Breakup Details"
            placeholder="e.g. Basic: ₹30k, Allowances/Reimbursement for Travel: ₹10k"
            value={stipendBreakup} onChange={e => setStipendBreakup(e.target.value)}
            sx={fieldSx}
            error={!!fieldErrors['stipend.stipend_breakup']}
            helperText={fieldErrors['stipend.stipend_breakup'] || 'Provide a detailed breakdown or other allowances (relocation, accommodation, etc.)'}
          />
        </Grid>
      </Grid>

      <SectionHeader title="Pre-Placement Offer (PPO)" subtitle="Is there a possibility of PPO based on internship performance?" />

      <Paper elevation={0} sx={{
        border: '1px solid', borderRadius: '14px', p: 2.5, mb: 3,
        borderColor: ppoAvailable ? '#16a34a40' : 'rgba(0,0,0,0.08)',
        bgcolor: ppoAvailable ? '#f0fdf4' : 'transparent', transition: 'all 0.2s',
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: ppoAvailable ? 2 : 0 }}>
          <Box>
            <Typography fontWeight={600} fontSize={14}>PPO Available?</Typography>
            <Typography variant="caption" color="text.secondary">Select if interns may be offered full-time roles.</Typography>
          </Box>
          <Switch
            checked={ppoAvailable} onChange={e => setPpoAvailable(e.target.checked)}
            sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#16a34a' }, '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#16a34a' } }}
          />
        </Box>
        <Collapse in={ppoAvailable}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth size="small" label={`Indicative PPO CTC (Annual) in ${currency}`} type="number"
                value={ppoCtc} onChange={e => setPpoCtc(e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start">{sym}</InputAdornment> }}
                sx={fieldSx}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField fullWidth multiline minRows={2} label="PPO Additional Details"
                placeholder="e.g. Based on final presentation and manager review."
                value={ppoDetails} onChange={e => setPpoDetails(e.target.value)} sx={fieldSx} />
            </Grid>
          </Grid>
        </Collapse>
      </Paper>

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
          <Button onClick={handleContinue} variant="contained" endIcon={<ArrowForwardIcon />}
            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700, px: 4, background: 'linear-gradient(90deg,#7d0000,#4a0000)', boxShadow: '0 4px 14px rgba(30,64,175,0.3)' }}>
            Save & Continue
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
