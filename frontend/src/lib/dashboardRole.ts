'use client';

/**
 * Client-only helpers for dashboard auth.
 *
 * Prefer using the `useAuth()` hook from `@/lib/auth` in React components.
 * These helpers are for use outside of React component trees (e.g. utility functions).
 */

export function isStoredAdmin(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const u = JSON.parse(localStorage.getItem('user') || '{}') as { role?: string };
    return u?.role === 'admin';
  } catch {
    return false;
  }
}

export function getStoredUser(): Record<string, unknown> | null {
  if (typeof window === 'undefined') return null;
  try {
    const u = JSON.parse(localStorage.getItem('user') || '{}');
    return u?.id ? u : null;
  } catch {
    return null;
  }
}
