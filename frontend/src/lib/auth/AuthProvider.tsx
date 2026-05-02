'use client';

import { useState, useEffect, useCallback, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import AuthContext, { AuthUser } from './AuthContext';
import api from '@/lib/api';

const STORAGE_KEY = 'user';
const AUTH_COOKIE = 'auth_indicator';

/**
 * Reads the stored user from localStorage.
 * Returns null if nothing stored or if the stored value is invalid.
 */
function readStoredUser(): AuthUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.token && parsed?.id) return parsed as AuthUser;
    return null;
  } catch {
    return null;
  }
}

/**
 * Persist the user to localStorage.
 */
function writeStoredUser(user: AuthUser): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

/**
 * Clear the stored user from localStorage.
 */
function clearStoredUser(): void {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Set a lightweight cookie that the Next.js Edge middleware can read.
 * This cookie carries no sensitive data — it's just a boolean flag.
 */
function setAuthCookie(): void {
  document.cookie = `${AUTH_COOKIE}=1; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax`;
}

function clearAuthCookie(): void {
  document.cookie = `${AUTH_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  /**
   * Validate the stored token against the server.
   * If the token is invalid/expired, clear state and redirect to login.
   */
  const checkAuth = useCallback(async () => {
    const stored = readStoredUser();
    if (!stored) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const response = await api.get('/auth/user');
      const serverUser = response.data.user;

      // Merge server data with stored token
      const merged: AuthUser = {
        ...serverUser,
        token: stored.token,
      };
      setUser(merged);
      writeStoredUser(merged);
      setAuthCookie();
    } catch {
      // Token is invalid — clear everything
      clearStoredUser();
      clearAuthCookie();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Log in with email/password.
   * Stores the user + token and updates context.
   */
  const login = useCallback(async (
    email: string,
    password: string,
    portal: 'recruiter' | 'admin'
  ): Promise<AuthUser> => {
    // Fetch CSRF cookie before stateful authentication
    const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/api\/?$/, '') || 'http://localhost:8000';
    await axios.get(`${baseUrl}/sanctum/csrf-cookie`, { withCredentials: true });

    const response = await api.post('/auth/login', { email, password, portal });
    const { token, user: serverUser } = response.data;

    const authUser: AuthUser = {
      ...serverUser,
      token,
    };

    writeStoredUser(authUser);
    setAuthCookie();
    setUser(authUser);
    return authUser;
  }, []);

  /**
   * Log out: revoke token on server, clear local state, redirect to login.
   */
  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // If the server call fails (token already expired), still clear locally
    }
    clearStoredUser();
    clearAuthCookie();
    setUser(null);
    router.push('/login');
  }, [router]);

  // On mount, validate the stored token
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
}
