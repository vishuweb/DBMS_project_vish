'use client';

import { Box, Paper, Typography, Skeleton } from '@mui/material';
import { ReactNode } from 'react';

interface StatCardProps {
  label: string;
  value: number | string;
  icon: ReactNode;
  color: string;
  bgGradient: string;
  loading?: boolean;
}

export default function StatCard({ label, value, icon, color, bgGradient, loading }: StatCardProps) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        borderRadius: '16px',
        background: '#fff',
        border: '1px solid rgba(0,0,0,0.06)',
        display: 'flex',
        alignItems: 'center',
        gap: 2.5,
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        '&:hover': {
          transform: 'translateY(-3px)',
          boxShadow: '0 12px 32px rgba(0,0,0,0.08)',
        },
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Background blob */}
      <Box
        sx={{
          position: 'absolute',
          right: -16,
          top: -16,
          width: 90,
          height: 90,
          borderRadius: '50%',
          background: bgGradient,
          opacity: 0.08,
        }}
      />

      {/* Icon */}
      <Box
        sx={{
          width: 52,
          height: 52,
          borderRadius: '14px',
          background: bgGradient,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          color: '#fff',
          fontSize: 26,
          boxShadow: `0 4px 14px ${color}44`,
        }}
      >
        {icon}
      </Box>

      {/* Content */}
      <Box>
        <Typography variant="caption" color="text.secondary" fontWeight={500} sx={{ textTransform: 'uppercase', letterSpacing: 0.8, fontSize: '11px' }}>
          {label}
        </Typography>
        {loading ? (
          <Skeleton width={60} height={36} />
        ) : (
          <Typography variant="h4" fontWeight={800} color="text.primary" lineHeight={1.1}>
            {value}
          </Typography>
        )}
      </Box>
    </Paper>
  );
}
