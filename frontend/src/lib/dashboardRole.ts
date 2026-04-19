/**
 * Client-only helpers for dashboard auth (reads `user` from localStorage).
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
