'use client';

/**
 * PdfAutoFillUploader
 * Drop-zone that sends a PDF to the Laravel /api/parse-pdf endpoint and
 * calls onParsed() with the extracted data so the parent form can
 * overwrite its fields immediately.
 */

import { useRef, useState, useCallback } from 'react';
import {
  Box, Typography, Button, CircularProgress,
  Alert, Collapse, Chip, Divider, LinearProgress,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import CloseIcon from '@mui/icons-material/Close';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import api from '@/lib/api';

interface Props {
  /** 'jnf' or 'inf' – tells the parser which field set to extract */
  formType: 'jnf' | 'inf';
  /** Called with the raw parsed payload so the parent can call updateForm() */
  onParsed: (data: Record<string, unknown>) => void;
}

interface ParseResult {
  fieldsCount: number;
  fileName: string;
  branches?: Record<string, string[]>;
  minCgpa?: string;
  fields: string[];
}

const FIELD_LABELS: Record<string, string> = {
  job_title:        'Job Title',
  designation:      'Designation',
  domain:           'Domain / Function',
  place_of_posting: 'Location',
  location_mode:    'Work Mode',
  job_description:  'Job Description',
  skills:           'Skills',
  expected_hires:   'Expected Hires',
  min_hires:        'Min Hires',
  joining_month:    'Joining Month',
  ctc:              'CTC',
  currency:         'Currency',
  bond_details:     'Bond Details',
  additional_info:  'Additional Info',
  // INF-specific
  internship_type:  'Internship Type',
  duration_weeks:   'Duration (weeks)',
  start_date:       'Start Date',
  stipend:          'Stipend',
};

export default function PdfAutoFillUploader({ formType, onParsed }: Props) {
  const inputRef              = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const [result, setResult]     = useState<ParseResult | null>(null);

  // ── Drag-and-drop ────────────────────────────────────────────────────────
  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  }, []);

  const onDragLeave = useCallback(() => setDragging(false), []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── File handler ─────────────────────────────────────────────────────────
  const handleFile = async (file: File) => {
    if (file.type !== 'application/pdf') {
      setError('Only PDF files are accepted.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('File is too large (max 5 MB).');
      return;
    }

    setError('');
    setResult(null);
    setLoading(true);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('form_type', formType);

    try {
      const res = await api.post('/parse-pdf', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const parsed: Record<string, unknown> = res.data?.data ?? {};

      // ── Separate meta keys from real form fields ─────────────────────
      const branches  = parsed['_branches'] as Record<string, string[]> | undefined;
      const minCgpa   = parsed['_min_cgpa'] as string | undefined;
      const filled    = parsed['_fields_filled'] as number ?? 0;

      // Remove internal keys before passing to form
      const formFields: Record<string, unknown> = Object.fromEntries(
        Object.entries(parsed).filter(([k]) => !k.startsWith('_'))
      );

      // Pass every parsed field into the parent's formData (overwrites)
      onParsed(formFields);

      // If we detected eligible branches, build an eligibility update
      if (branches) {
        const eligUpdate = buildEligibilityUpdate(branches, minCgpa);
        if (eligUpdate) onParsed({ eligibility: eligUpdate });
      }

      setResult({
        fieldsCount: filled,
        fileName: file.name,
        branches,
        minCgpa,
        fields: Object.keys(formFields),
      });
    } catch (err: unknown) {
      const axErr = err as { response?: { data?: { error?: string; detail?: string; message?: string } } };
      const d = axErr?.response?.data;
      const base = d?.error ?? d?.message ?? 'Failed to parse PDF. Please try again.';
      const hint = d?.detail ? ` ${String(d.detail).slice(0, 200)}` : '';
      setError(base + hint);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setResult(null);
    setError('');
    if (inputRef.current) inputRef.current.value = '';
  };

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <Box>
      {/* Drop Zone */}
      {!result && (
        <Box
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => !loading && inputRef.current?.click()}
          sx={{
            border: `2px dashed ${dragging ? '#4a0000' : '#bfdbfe'}`,
            borderRadius: '14px',
            p: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 1.5,
            bgcolor: dragging ? '#f8ecec' : '#f0f9ff',
            cursor: loading ? 'default' : 'pointer',
            transition: 'all 0.2s',
            '&:hover': loading ? {} : { borderColor: '#8A0303', bgcolor: '#e0f2fe' },
          }}
        >
          {loading ? (
            <>
              <CircularProgress size={36} sx={{ color: '#8A0303' }} />
              <Typography fontWeight={600} color="#1d4ed8">
                Parsing PDF…
              </Typography>
              <LinearProgress sx={{ width: '60%', borderRadius: 4 }} />
              <Typography variant="caption" color="text.secondary">
                Extracting fields from your document
              </Typography>
            </>
          ) : (
            <>
              <Box sx={{
                width: 52, height: 52, borderRadius: '14px',
                background: 'linear-gradient(135deg,#7d0000,#8A0303)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <AutoFixHighIcon sx={{ color: '#fff', fontSize: 28 }} />
              </Box>
              <Typography fontWeight={700} fontSize={15} color="#1e293b">
                Auto-fill from PDF
              </Typography>
              <Typography variant="body2" color="text.secondary" textAlign="center">
                Drop your company JD / notice PDF here and we&apos;ll pre-fill all
                matching fields automatically
              </Typography>
              <Button
                variant="outlined" size="small" startIcon={<CloudUploadIcon />}
                sx={{
                  mt: 0.5, borderRadius: '10px', textTransform: 'none',
                  fontWeight: 600, borderColor: '#93c5fd', color: '#1d4ed8',
                  '&:hover': { borderColor: '#4a0000', bgcolor: '#fdf2f2' },
                }}
              >
                Browse PDF (max 5 MB)
              </Button>
              <Typography variant="caption" color="text.secondary">
                Selectable-text PDFs only
              </Typography>
            </>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf"
            hidden
            onChange={e => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }}
          />
        </Box>
      )}

      {/* Error */}
      <Collapse in={!!error}>
        <Alert
          severity="error"
          sx={{ mt: 2, borderRadius: '10px', fontSize: 13 }}
          onClose={() => setError('')}
        >
          {error}
        </Alert>
      </Collapse>

      {/* Success Panel */}
      <Collapse in={!!result}>
        {result && (
          <Box sx={{
            mt: 2, border: '1.5px solid #bbf7d0', borderRadius: '14px',
            bgcolor: '#f0fdf4', p: 2.5,
          }}>
            {/* Header */}
            <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{
                  width: 36, height: 36, borderRadius: '10px',
                  background: 'linear-gradient(135deg,#16a34a,#22c55e)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <CheckCircleIcon sx={{ color: '#fff', fontSize: 20 }} />
                </Box>
                <Box>
                  <Typography fontWeight={700} fontSize={14} color="#15803d">
                    PDF Parsed Successfully
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {result.fieldsCount} field{result.fieldsCount !== 1 ? 's' : ''} auto-filled
                  </Typography>
                </Box>
              </Box>
              <Button
                size="small" onClick={handleClear}
                startIcon={<CloseIcon sx={{ fontSize: 14 }} />}
                sx={{ textTransform: 'none', fontSize: 12, color: '#64748b', fontWeight: 600 }}
              >
                Clear
              </Button>
            </Box>

            <Divider sx={{ mb: 1.5, borderColor: '#bbf7d0' }} />

            {/* File name */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
              <InsertDriveFileIcon sx={{ fontSize: 16, color: '#16a34a' }} />
              <Typography variant="caption" color="text.secondary" fontWeight={500}>
                {result.fileName}
              </Typography>
            </Box>

            {/* Field chips */}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8 }}>
              {result.fields.filter(k => FIELD_LABELS[k]).map(key => (
                <Chip
                  key={key}
                  label={FIELD_LABELS[key]}
                  size="small"
                  icon={<CheckCircleIcon sx={{ fontSize: '13px !important', color: '#16a34a !important' }} />}
                  sx={{
                    bgcolor: '#dcfce7', color: '#15803d',
                    fontWeight: 600, fontSize: 11, height: 22,
                  }}
                />
              ))}
              {result.branches && Object.values(result.branches).some(b => b.length > 0) && (
                <Chip
                  label="Eligible Branches"
                  size="small"
                  icon={<CheckCircleIcon sx={{ fontSize: '13px !important', color: '#15803d !important' }} />}
                  sx={{ bgcolor: '#dcfce7', color: '#15803d', fontWeight: 600, fontSize: 11, height: 22 }}
                />
              )}
              {result.minCgpa && (
                <Chip
                  label={`Min CGPA: ${result.minCgpa}`}
                  size="small"
                  sx={{ bgcolor: '#dcfce7', color: '#15803d', fontWeight: 600, fontSize: 11, height: 22 }}
                />
              )}
            </Box>

            <Alert severity="info" sx={{ mt: 2, borderRadius: '10px', fontSize: 12 }}>
              All extracted fields have been pre-filled. Please review and correct any values
              before submitting.
            </Alert>
          </Box>
        )}
      </Collapse>
    </Box>
  );
}

// ---------------------------------------------------------------------------
// Helper: Build eligibility update from detected branches
// ---------------------------------------------------------------------------
function buildEligibilityUpdate(
  branches: Record<string, string[]>,
  minCgpa?: string
): Record<string, unknown> | null {
  const anyBranch = Object.values(branches).some(b => b.length > 0);
  if (!anyBranch) return null;

  const makeEntries = (list: string[]) =>
    Object.fromEntries(list.map(b => [b, {
      selected: true,
      min_cgpa: minCgpa ?? '',
      max_backlogs: '',
    }]));

  return {
    btech: makeEntries(branches.btech ?? []),
    mtech: makeEntries(branches.mtech ?? []),
    msc:   makeEntries(branches.msc ?? []),
    mba:   makeEntries(branches.mba ?? []),
    phd:   null,
    ma:    false,
  };
}
