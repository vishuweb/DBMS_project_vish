'use client';

import { Box, Paper, Typography, Skeleton } from '@mui/material';
import { ReactNode } from 'react';

const SANS = '"Inter", "Roboto", "Helvetica", "Arial", sans-serif';

interface StatCardProps {
  label: string;
  value: number | string;
  icon: ReactNode;
  /** Accent for left bar + icon (hex) */
  accent: string;
  loading?: boolean;
}

export default function StatCard({ label, value, icon, accent, loading }: StatCardProps) {
  return (
    <Paper
      elevation={0}
      sx={{
        position: 'relative',
        pl: 2,
        pr: 2,
        py: 2,
        borderRadius: '12px',
        bgcolor: '#fff',
        border: '1px solid rgba(15, 23, 42, 0.08)',
        borderLeft: `3px solid ${accent}`,
        transition: 'box-shadow 0.2s ease, border-color 0.2s ease',
        overflow: 'hidden',
        '&:hover': {
          boxShadow: '0 8px 24px rgba(15, 23, 42, 0.06)',
          borderColor: 'rgba(15, 23, 42, 0.12)',
        },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 1.5,
        }}
      >
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            variant="caption"
            sx={{
              fontFamily: SANS,
              fontWeight: 600,
              fontSize: '0.7rem',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: 'text.secondary',
              display: 'block',
              mb: 0.75,
              lineHeight: 1.3,
            }}
          >
            {label}
          </Typography>
          {loading ? (
            <Skeleton width={72} height={40} sx={{ borderRadius: 1 }} />
          ) : (
            <Typography
              component="p"
              sx={{
                fontFamily: SANS,
                fontWeight: 800,
                fontSize: { xs: '1.75rem', sm: '2rem' },
                lineHeight: 1.05,
                color: 'text.primary',
                letterSpacing: '-0.02em',
              }}
            >
              {value}
            </Typography>
          )}
        </Box>
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: '10px',
            bgcolor: `${accent}14`,
            color: accent,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            '& .MuiSvgIcon-root': { fontSize: 22 },
          }}
        >
          {icon}
        </Box>
      </Box>
    </Paper>
  );
}
