'use client';

import { ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Box, CircularProgress, Typography } from '@mui/material';
import useAuth from '@/lib/auth/useAuth';

interface ProtectedRouteProps {
  children: ReactNode;
  /** Optional: restrict to specific role(s). If omitted, any authenticated user is allowed. */
  allowedRoles?: string[];
  /** Where to redirect unauthenticated users. Defaults to '/login'. */
  loginPath?: string;
  /** Where to redirect users whose role doesn't match. Defaults to '/dashboard'. */
  forbiddenPath?: string;
}

/**
 * Client-side route guard.
 *
 * Wraps page content and enforces authentication + optional role checks.
 * Shows a centered loading spinner while auth state is resolving.
 *
 * Usage:
 *   <ProtectedRoute>                            — any logged-in user
 *   <ProtectedRoute allowedRoles={['admin']}>   — admin only
 */
export default function ProtectedRoute({
  children,
  allowedRoles,
  loginPath = '/login',
  forbiddenPath = '/dashboard',
}: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return; // Still checking auth

    if (!user) {
      router.replace(loginPath);
      return;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      router.replace(forbiddenPath);
    }
  }, [user, loading, allowedRoles, loginPath, forbiddenPath, router]);

  // Show loading spinner while auth is resolving
  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          gap: 2,
          bgcolor: '#F3F5FA',
        }}
      >
        <CircularProgress size={40} sx={{ color: '#7d0000' }} />
        <Typography variant="body2" color="text.secondary" fontWeight={500}>
          Verifying your session…
        </Typography>
      </Box>
    );
  }

  // Not authenticated — will redirect (don't flash content)
  if (!user) {
    return null;
  }

  // Wrong role — will redirect
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return null;
  }

  return <>{children}</>;
}
