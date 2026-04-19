'use client';

import { Box, Typography, Paper, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';

export type BranchEntry = {
  selected?: boolean;
  min_cgpa?: string;
  max_backlogs?: string;
};

export type WizardEligibilityShape = {
  btech?: Record<string, BranchEntry>;
  mtech?: Record<string, BranchEntry>;
  msc?: Record<string, BranchEntry>;
  mba?: Record<string, BranchEntry>;
  phd?: string | null;
  ma?: boolean;
};

const SECTION_LABELS: Record<string, string> = {
  btech: 'B.Tech / Dual Degree / Int. M.Tech',
  mtech: 'M.Tech (GATE)',
  msc: 'M.Sc / M.Sc.Tech (JAM)',
  mba: 'MBA (CAT)',
};

const SECTION_ORDER = ['btech', 'mtech', 'msc', 'mba'] as const;

function tryParseWizardJson(raw: string): WizardEligibilityShape | null {
  try {
    const o = JSON.parse(raw) as unknown;
    if (!o || typeof o !== 'object') return null;
    let looksLikeMatrix = false;
    for (const key of SECTION_ORDER) {
      const sec = (o as Record<string, unknown>)[key];
      if (!sec || typeof sec !== 'object') continue;
      for (const v of Object.values(sec)) {
        if (v && typeof v === 'object' && 'selected' in (v as object)) {
          looksLikeMatrix = true;
          break;
        }
      }
      if (looksLikeMatrix) break;
    }
    return looksLikeMatrix ? (o as WizardEligibilityShape) : null;
  } catch {
    return null;
  }
}

type Props = {
  additionalText?: string | null;
};

/**
 * Renders wizard eligibility JSON (branch matrices) as tables; otherwise shows plain text notes.
 */
export default function EligibilityWizardDisplay({ additionalText }: Props) {
  const raw = additionalText?.trim();
  if (!raw) return null;

  const parsed = tryParseWizardJson(raw);
  if (!parsed) {
    return (
      <Box sx={{ mt: 2, p: 1.5, bgcolor: '#fefce8', borderRadius: '8px', border: '1px solid #fde68a' }}>
        <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.6, fontSize: 11, mb: 0.5, display: 'block' }}>
          Additional eligibility notes
        </Typography>
        <Typography variant="body2" fontSize={12} color="#92400e" sx={{ whiteSpace: 'pre-wrap' }}>
          {raw}
        </Typography>
      </Box>
    );
  }

  const sections: { title: string; rows: { branch: string; min_cgpa: string; max_backlogs: string }[] }[] = [];

  for (const key of SECTION_ORDER) {
    const map = parsed[key];
    if (!map || typeof map !== 'object') continue;
    const rows: { branch: string; min_cgpa: string; max_backlogs: string }[] = [];
    for (const [branch, entry] of Object.entries(map)) {
      if (!entry?.selected) continue;
      rows.push({
        branch,
        min_cgpa: entry.min_cgpa?.trim() ? String(entry.min_cgpa) : '—',
        max_backlogs: entry.max_backlogs?.trim() ? String(entry.max_backlogs) : '—',
      });
    }
    if (rows.length > 0) {
      sections.push({ title: SECTION_LABELS[key], rows });
    }
  }

  const phd = typeof parsed.phd === 'string' && parsed.phd.trim() ? parsed.phd.trim() : null;
  const ma = Boolean(parsed.ma);

  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.6, fontSize: 11, mb: 1.5, display: 'block' }}>
        Eligible programmes &amp; branches
      </Typography>

      {sections.length === 0 && !phd && !ma && (
        <Typography variant="body2" color="text.secondary">
          No branches selected in the wizard matrix.
        </Typography>
      )}

      {sections.map((sec) => (
        <Paper
          key={sec.title}
          elevation={0}
          sx={{
            mb: 2,
            border: '1px solid rgba(125, 0, 0, 0.15)',
            borderRadius: '10px',
            overflow: 'hidden',
          }}
        >
          <Box sx={{ px: 2, py: 1, bgcolor: 'rgba(125, 0, 0, 0.06)' }}>
            <Typography variant="subtitle2" fontWeight={700} fontSize={13} color="#7d0000">
              {sec.title}
            </Typography>
          </Box>
          <Table size="small" sx={{ '& td, & th': { fontSize: 13 } }}>
            <TableHead>
              <TableRow sx={{ bgcolor: '#fafafa' }}>
                <TableCell>Branch / programme</TableCell>
                <TableCell align="right">Min. CGPA</TableCell>
                <TableCell align="right">Max backlogs</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sec.rows.map((r) => (
                <TableRow key={r.branch}>
                  <TableCell>{r.branch}</TableCell>
                  <TableCell align="right">{r.min_cgpa}</TableCell>
                  <TableCell align="right">{r.max_backlogs}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      ))}

      {(phd || ma) && (
        <Box sx={{ mt: 1, p: 1.5, borderRadius: '8px', bgcolor: '#f8fafc', border: '1px solid #e2e8f0' }}>
          {phd && (
            <Typography variant="body2" fontSize={13} sx={{ mb: ma ? 1 : 0 }}>
              <strong>Ph.D (GATE / NET):</strong> {phd}
            </Typography>
          )}
          {ma && (
            <Typography variant="body2" fontSize={13}>
              <strong>M.A. Digital Humanities:</strong> Yes
            </Typography>
          )}
        </Box>
      )}
    </Box>
  );
}
