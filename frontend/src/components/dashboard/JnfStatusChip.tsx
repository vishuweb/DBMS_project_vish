'use client';

import { Chip } from '@mui/material';

const STATUS_MAP: Record<string, { label: string; color: 'default' | 'primary' | 'success' | 'error' | 'warning'; bg: string; text: string }> = {
  draft: {
    label: 'Draft',
    color: 'default',
    bg: '#f1f5f9',
    text: '#64748b',
  },
  // 'pending' is a legacy status treated identically to 'submitted'
  pending: {
    label: 'Submitted',
    color: 'primary',
    bg: '#f8ecec',
    text: '#1d4ed8',
  },
  submitted: {
    label: 'Submitted',
    color: 'primary',
    bg: '#f8ecec',
    text: '#1d4ed8',
  },
  under_review: {
    label: 'Under Review',
    color: 'warning',
    bg: '#fef3c7',
    text: '#d97706',
  },
  approved: {
    label: 'Approved',
    color: 'success',
    bg: '#dcfce7',
    text: '#16a34a',
  },
  rejected: {
    label: 'Rejected',
    color: 'error',
    bg: '#fee2e2',
    text: '#dc2626',
  },
  reverted: {
    label: 'Unlocked for Editing',
    color: 'warning',
    bg: '#fff7ed',
    text: '#c2410c',
  },
  change_requested: {
    label: 'Edit Requested',
    color: 'warning',
    bg: '#fef3c7',
    text: '#b45309',
  },
};

export default function JnfStatusChip({ status }: { status: string }) {
  const config = STATUS_MAP[status] || STATUS_MAP['draft'];

  return (
    <Chip
      label={config.label}
      size="small"
      sx={{
        bgcolor: config.bg,
        color: config.text,
        fontWeight: 600,
        fontSize: '12px',
        borderRadius: '8px',
        height: 26,
        '& .MuiChip-label': { px: 1.5 },
      }}
    />
  );
}
