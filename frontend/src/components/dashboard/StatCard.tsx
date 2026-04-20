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
        pl: 1.75,
        pr: 1.75,
        py: 1.6,
        borderRadius: 2.25,
        bgcolor: '#fcfdff',
        border: '1px solid rgba(15, 23, 42, 0.08)',
        transition: 'box-shadow 0.2s ease, border-color 0.2s ease, transform 0.2s ease',
        overflow: 'hidden',
        '&:hover': {
          boxShadow: '0 8px 20px rgba(15, 23, 42, 0.06)',
          borderColor: 'rgba(15, 23, 42, 0.14)',
          transform: 'translateY(-1px)',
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
              fontSize: '0.655rem',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: '#64748b',
              display: 'block',
              mb: 0.6,
              lineHeight: 1.35,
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
                fontSize: { xs: '1.5rem', sm: '1.7rem' },
                lineHeight: 1.05,
                color: '#0f172a',
                letterSpacing: '-0.02em',
              }}
            >
              {value}
            </Typography>
          )}
        </Box>
        <Box
          sx={{
            width: 34,
            height: 34,
            borderRadius: 1.5,
            bgcolor: `${accent}16`,
            color: accent,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            border: '1px solid rgba(15, 23, 42, 0.04)',
            '& .MuiSvgIcon-root': { fontSize: 18 },
          }}
        >
          {icon}
        </Box>
      </Box>
    </Paper>
  );
}
