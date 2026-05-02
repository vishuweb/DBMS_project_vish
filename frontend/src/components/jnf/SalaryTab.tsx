'use client';

import { useState, useEffect } from 'react';
import {
  Box, Grid, TextField, Typography, Button, Divider, Paper,
  FormControl, InputLabel, Select, MenuItem, Switch, Collapse,
  Table, TableHead, TableBody, TableRow, TableCell,
  InputAdornment,
  FormHelperText,
  Autocomplete
} from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { CURRENCIES, getCurrencySymbol } from '@/lib/currencies';

interface Props {
  formData: Record<string, unknown>;
  updateForm: (data: Record<string, unknown>) => void;
  onNext: (patch?: Record<string, unknown>) => void | Promise<void>;
  onBack: () => void;
  onSaveDraft?: (patch?: Record<string, unknown>) => void | Promise<void>;
  fieldErrors?: Record<string, string>;
}

const PROGRAMME_ROWS = ['UG (B.Tech/Dual)', 'PG - M.Tech', 'PG - M.Sc', 'MBA'];

const BONUS_FIELDS = [
  { key: 'joining_bonus', label: 'Joining Bonus' },
  { key: 'retention_bonus', label: 'Retention Bonus' },
  { key: 'variable_bonus', label: 'Variable / Performance Bonus' },
  { key: 'relocation_allowance', label: 'Relocation Allowance' },
  { key: 'medical_allowance', label: 'Medical Allowance' },
];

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

interface SalaryRow { ctc: string; base: string; takehome: string; }

export default function SalaryTab({ formData, updateForm, onNext, onBack, onSaveDraft, fieldErrors = {} }: Props) {
  const { salary } = formData as any;

  const initialCurrency = ((salary?.currency as string) || (formData.currency as string) || 'INR').split(' ')[0];
  const [currency, setCurrency] = useState<string>(initialCurrency);
  const [sameForAll, setSameForAll] = useState<boolean>(salary?.same_for_all ?? true);
  const [pdfOnly, setPdfOnly] = useState<boolean>(!!salary?.pdf_only);
  const [pdfFile, setPdfFile] = useState<string>(salary?.pdf_file || '');
  const [pdfFileName, setPdfFileName] = useState<string>(salary?.pdf_filename || '');
  const [grossSalary, setGrossSalary] = useState<string>(salary?.gross_salary || (formData.ctc as string) || '');
  const [ctcBreakup, setCtcBreakup] = useState<string>(salary?.ctc_breakup || '');
  const [bondAmount, setBondAmount] = useState<string>(salary?.bond_amount || '');
  const [bondDuration, setBondDuration] = useState<string>(salary?.bond_duration || '');
  const [deductions, setDeductions] = useState<string>(salary?.deductions || '');
  const [esops, setEsops] = useState<boolean>(!!salary?.esops);
  const [esopDetails, setEsopDetails] = useState<string>(salary?.esops?.details || '');
  const [vestPeriod, setVestPeriod] = useState<string>(salary?.esops?.vest_period || '');

  const [bonuses, setBonuses] = useState<Record<string, { enabled: boolean; value: string }>>(() => {
    return salary?.bonuses || Object.fromEntries(BONUS_FIELDS.map(f => [f.key, { enabled: false, value: '' }]));
  });

  const [rows, setRows] = useState<Record<string, SalaryRow>>(() => {
    if (salary?.rows) {
      if (salary.same_for_all && salary.rows.all) {
        const baseRows = Object.fromEntries(PROGRAMME_ROWS.map(r => [r, { ctc: '', base: '', takehome: '' }]));
        baseRows['UG (B.Tech/Dual)'] = salary.rows.all;
        return baseRows;
      }
      return salary.rows;
    }
    const def = Object.fromEntries(PROGRAMME_ROWS.map(r => [r, { ctc: '', base: '', takehome: '' }]));
    if (formData.ctc) def['UG (B.Tech/Dual)'].ctc = formData.ctc as string;
    return def;
  });

  // Sync auto-fill dynamically if tab is already mounted without breaking manually entered `salary` data
  useEffect(() => {
    if (!salary && formData.ctc) setGrossSalary(formData.ctc as string);
    if (!salary && formData.currency) setCurrency(formData.currency as string);
    if (!salary && formData.bond_details) setCtcBreakup(prev => prev || `Extracted Bond Details:\n${formData.bond_details as string}`);

    if (!salary && formData.ctc) {
      setRows(prev => {
        if (!prev['UG (B.Tech/Dual)'].ctc) {
          return { ...prev, 'UG (B.Tech/Dual)': { ...prev['UG (B.Tech/Dual)'], ctc: formData.ctc as string } };
        }
        return prev;
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.ctc, formData.currency, formData.bond_details, salary]);

  const sym = getCurrencySymbol(currency);

  const rowFieldError = (prog: string, field: 'ctc' | 'base' | 'takehome') =>
    fieldErrors[`salary.row.${prog}.${field}`] || '';

  const updateRow = (prog: string, field: keyof SalaryRow, val: string) => {
    setRows(prev => ({ ...prev, [prog]: { ...prev[prog], [field]: val } }));
  };

  const updateBonus = (key: string, field: 'enabled' | 'value', val: boolean | string) => {
    setBonuses(prev => ({ ...prev, [key]: { ...prev[key], [field]: val } }));
  };

  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        alert('Please upload a PDF file.');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert('File is too large. Please upload a file smaller than 5MB.');
        return;
      }
      setPdfFileName(file.name);
      const reader = new FileReader();
      reader.onload = (ev) => {
        setPdfFile(ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const buildPatch = () => ({
    salary: {
      pdf_only: pdfOnly,
      pdf_file: pdfFile,
      pdf_filename: pdfFileName,
      currency, same_for_all: sameForAll,
      rows: sameForAll ? { all: rows['UG (B.Tech/Dual)'] } : rows,
      bonuses, gross_salary: grossSalary, ctc_breakup: ctcBreakup,
      bond_amount: bondAmount, bond_duration: bondDuration, deductions,
      esops: esops ? { details: esopDetails, vest_period: vestPeriod } : null,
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
      {/* PDF Only Toggle */}
      <Paper elevation={0} sx={{ border: '1px solid', borderColor: pdfOnly ? '#7d000040' : '#e0e7ff', borderRadius: '12px', px: 2.5, py: 2, mb: 3, bgcolor: pdfOnly ? '#fdf2f2' : '#f8fafc', display: 'flex', alignItems: 'flex-start', flexDirection: 'column', gap: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'space-between' }}>
          <Box>
            <Typography fontSize={14} fontWeight={600} color="#1e293b">
              Attach PDF instead of filling details manually
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Check this if you prefer to upload a salary breakdown PDF.
            </Typography>
          </Box>
          <Switch
            checked={pdfOnly}
            onChange={e => setPdfOnly(e.target.checked)}
            sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#7d0000' }, '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#7d0000' } }}
          />
        </Box>
        <Collapse in={pdfOnly} sx={{ width: '100%' }}>
          <Divider sx={{ my: 1.5 }} />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Button variant="outlined" component="label" sx={{ textTransform: 'none', borderRadius: '8px', borderColor: '#cbd5e1', color: '#475569' }}>
              Upload PDF
              <input type="file" accept="application/pdf" hidden onChange={handlePdfUpload} />
            </Button>
            {pdfFileName && (
              <Typography variant="body2" color="#16a34a" fontWeight={600}>
                {pdfFileName} attached.
              </Typography>
            )}
          </Box>
          {fieldErrors['salary.pdf_file'] && (
            <FormHelperText error sx={{ mt: 1 }}>{fieldErrors['salary.pdf_file']}</FormHelperText>
          )}
        </Collapse>
      </Paper>

      <Collapse in={!pdfOnly}>
      {/* Currency + Structure Toggle */}
      <SectionHeader title="Salary Structure Settings" />
      <Grid container spacing={2} alignItems="center" sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Autocomplete
            size="small"
            options={CURRENCIES}
            getOptionLabel={(option) => `${option.code} (${option.symbol})`}
            isOptionEqualToValue={(option, value) => option.code === value.code}
            filterOptions={(options, { inputValue }) => {
              const q = inputValue.toLowerCase();
              return options.filter(o => o.code.toLowerCase().includes(q) || o.symbol.toLowerCase().includes(q));
            }}
            renderOption={(props, option) => {
              const { key, ...rest } = props as any;
              return (
                <li key={option.code} {...rest}>
                  {option.code} ({option.symbol})
                </li>
              );
            }}
            value={CURRENCIES.find(c => c.code === currency) || CURRENCIES.find(c => c.code === 'INR') || undefined}
            onChange={(e, newValue) => setCurrency(newValue ? newValue.code : 'INR')}
            disableClearable
            renderInput={(params) => (
              <TextField {...params} label="Currency" sx={fieldSx} error={!!fieldErrors['salary.currency']} helperText={fieldErrors['salary.currency'] || ''} />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 8 }}>
          <Paper elevation={0} sx={{ border: '1px solid #e0e7ff', borderRadius: '12px', px: 2.5, py: 1.5, bgcolor: '#f0f4ff', display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography fontSize={13} fontWeight={500} color="#1e293b">
              Same salary structure for all programmes?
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

      {/* CTC Table */}
      <SectionHeader title="Compensation Breakdown" subtitle={`Enter amounts in ${currency}`} />
      <Paper elevation={0} sx={{ border: '1px solid rgba(0,0,0,0.08)', borderRadius: '14px', overflow: 'hidden', mb: 3 }}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: '#f8fafc' }}>
              {['Programme', 'CTC (Annual)', 'Base / Fixed', 'Monthly Take-home'].map(h => (
                <TableCell key={h} align={h === 'Programme' ? 'left' : 'right'}
                  sx={{ fontWeight: 700, fontSize: 12, color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  {h}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {(sameForAll ? ['UG (B.Tech/Dual)'] : PROGRAMME_ROWS).map(prog => {
              const errPrefix = sameForAll ? 'all' : prog;
              return (
              <TableRow key={prog} sx={{ '& td': { py: 1.5 }, '&:hover': { bgcolor: '#f8faff' } }}>
                <TableCell>
                  <Typography fontSize={13} fontWeight={600} color="#1e293b">
                    {sameForAll ? 'All Programmes' : prog}
                  </Typography>
                </TableCell>
                {(['ctc', 'base', 'takehome'] as const).map(field => (
                  <TableCell key={field} align="right" sx={{ width: 180, verticalAlign: 'top' }}>
                    <TextField
                      size="small" type="number" placeholder="0.00"
                      value={rows[prog]?.[field] || ''}
                      onChange={e => updateRow(prog, field, e.target.value)}
                      InputProps={{ startAdornment: <InputAdornment position="start"><Typography fontSize={13} color="text.secondary">{sym}</Typography></InputAdornment> }}
                      sx={{ ...fieldSx, '& input': { textAlign: 'right', fontSize: 13 }, width: 160 }}
                      error={!!fieldErrors[`salary.row.${errPrefix}.${field}`]}
                      helperText={rowFieldError(errPrefix, field)}
                    />
                  </TableCell>
                ))}
              </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Paper>

      {/* Bonus Components */}
      <SectionHeader title="Additional Compensation Components" subtitle="Toggle to include and specify amounts" />
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {BONUS_FIELDS.map(({ key, label }) => (
          <Grid size={{ xs: 12, sm: 6 }} key={key}>
            <Paper elevation={0} sx={{
              border: '1px solid', borderRadius: '12px', p: 2,
              borderColor: bonuses[key].enabled ? '#7d000040' : 'rgba(0,0,0,0.08)',
              bgcolor: bonuses[key].enabled ? '#f0f4ff' : 'transparent',
              transition: 'all 0.2s',
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: bonuses[key].enabled ? 1.5 : 0 }}>
                <Typography fontSize={13} fontWeight={600}>{label}</Typography>
                <Switch
                  checked={bonuses[key].enabled} size="small"
                  onChange={e => updateBonus(key, 'enabled', e.target.checked)}
                  sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#7d0000' }, '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#7d0000' } }}
                />
              </Box>
              <Collapse in={bonuses[key].enabled}>
                <TextField
                  fullWidth size="small" placeholder={`Amount in ${currency}`}
                  value={bonuses[key]?.value || ''}
                  onChange={e => updateBonus(key, 'value', e.target.value)}
                  InputProps={{ startAdornment: <InputAdornment position="start">{sym}</InputAdornment> }}
                  sx={fieldSx}
                />
              </Collapse>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* ESOPs */}
      <Paper elevation={0} sx={{
        border: '1px solid', borderRadius: '14px', p: 2.5, mb: 3,
        borderColor: esops ? '#7d000040' : 'rgba(0,0,0,0.08)',
        bgcolor: esops ? '#f0f4ff' : 'transparent', transition: 'all 0.2s',
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: esops ? 2 : 0 }}>
          <Box>
            <Typography fontWeight={600} fontSize={14}>ESOPs / Stock Options</Typography>
            <Typography variant="caption" color="text.secondary">Employee stock ownership plan details</Typography>
          </Box>
          <Switch
            checked={esops} onChange={e => setEsops(e.target.checked)}
            sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#7d0000' }, '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#7d0000' } }}
          />
        </Box>
        <Collapse in={esops}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 8 }}>
              <TextField fullWidth size="small" label="ESOP / Stock Details"
                placeholder="e.g. 500 RSUs vesting over 4 years"
                value={esopDetails} onChange={e => setEsopDetails(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField fullWidth size="small" label="Vest Period"
                placeholder="e.g. 4 years"
                value={vestPeriod} onChange={e => setVestPeriod(e.target.value)} sx={fieldSx} />
            </Grid>
          </Grid>
        </Collapse>
      </Paper>

      {/* Bond & Deductions */}
      <SectionHeader title="Bond & Deductions" />
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <TextField
            fullWidth size="small" label="Bond Amount" placeholder="e.g. 2,00,000"
            value={bondAmount} onChange={e => setBondAmount(e.target.value)}
            InputProps={{ startAdornment: <InputAdornment position="start">{sym}</InputAdornment> }}
            sx={fieldSx}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <TextField fullWidth size="small" label="Bond Duration" placeholder="e.g. 2 years"
            value={bondDuration} onChange={e => setBondDuration(e.target.value)} sx={fieldSx} />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <TextField fullWidth size="small" label="Deductions (if any)" placeholder="e.g. PF, ESI"
            value={deductions} onChange={e => setDeductions(e.target.value)} sx={fieldSx} />
        </Grid>
      </Grid>

      {/* CTC Breakup */}
      <SectionHeader title="CTC Breakup & Gross Salary" />
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            fullWidth size="small" label={`Gross Salary (Annual) in ${currency}`} type="number"
            value={grossSalary} onChange={e => setGrossSalary(e.target.value)}
            InputProps={{ startAdornment: <InputAdornment position="start">{sym}</InputAdornment> }}
            sx={fieldSx}
            error={!!fieldErrors['salary.gross_salary']}
            helperText={fieldErrors['salary.gross_salary'] || ''}
          />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField
            fullWidth multiline minRows={3} label="CTC Breakup Details"
            placeholder="e.g. Basic Salary: ₹6L, HRA: ₹2L, LTA: ₹1L, PF contribution: ₹0.72L, Variable: ₹2.28L"
            value={ctcBreakup} onChange={e => setCtcBreakup(e.target.value)}
            sx={fieldSx}
            error={!!fieldErrors['salary.ctc_breakup']}
            helperText={fieldErrors['salary.ctc_breakup'] || 'Provide a detailed breakdown of CTC components'}
          />
        </Grid>
      </Grid>
      </Collapse>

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
