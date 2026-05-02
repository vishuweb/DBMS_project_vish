'use client';

import { useContext } from 'react';
import AuthContext, { AuthContextType } from './AuthContext';

/**
 * Hook to access authentication state and actions.
 *
 * Usage:
 *   const { user, loading, login, logout } = useAuth();
 */
export default function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an <AuthProvider>');
  }
  return context;
}
