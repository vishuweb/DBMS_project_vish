import { Chip } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingIcon from '@mui/icons-material/Pending';
import EditNoteIcon from '@mui/icons-material/EditNote';
import CancelIcon from '@mui/icons-material/Cancel';

export default function InfStatusChip({ status }: { status: string }) {
  const normalized = (status || '').toLowerCase();

  let color = '#64748b';
  let bgcolor = '#f1f5f9';
  let icon = <PendingIcon sx={{ fontSize: '14px !important' }} />;
  let label = 'Unknown';

  if (normalized === 'draft') {
    color = '#475569'; bgcolor = '#e2e8f0'; icon = <EditNoteIcon sx={{ fontSize: '14px !important' }} />; label = 'Draft';
  } else if (normalized === 'submitted' || normalized === 'pending') {
    color = '#f59e0b'; bgcolor = '#fef3c7'; icon = <PendingIcon sx={{ fontSize: '14px !important' }} />; label = 'Submitted';
  } else if (normalized === 'approved') {
    color = '#10b981'; bgcolor = '#d1fae5'; icon = <CheckCircleIcon sx={{ fontSize: '14px !important' }} />; label = 'Approved';
  } else if (normalized === 'rejected' || normalized === 'declined') {
    color = '#ef4444'; bgcolor = '#fee2e2'; icon = <CancelIcon sx={{ fontSize: '14px !important' }} />; label = 'Rejected';
  } else if (normalized === 'reverted') {
    color = '#c2410c'; bgcolor = '#fff7ed'; icon = <EditNoteIcon sx={{ fontSize: '14px !important' }} />; label = 'Unlocked for Editing';
  } else if (normalized === 'change_requested') {
    color = '#b45309'; bgcolor = '#fef3c7'; icon = <PendingIcon sx={{ fontSize: '14px !important' }} />; label = 'Edit Requested';
  }

  return (
    <Chip
      icon={icon}
      label={label}
      size="small"
      sx={{
        bgcolor, color, fontWeight: 700, fontSize: 11, height: 22,
        '& .MuiChip-icon': { color: 'inherit' },
      }}
    />
  );
}
