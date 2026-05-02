'use client';

import { createContext } from 'react';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'recruiter';
  token: string;
  company_id?: number;
  company_name?: string;
  [key: string]: unknown;
}

export interface AuthContextType {
  /** The authenticated user, or null if not logged in */
  user: AuthUser | null;
  /** True while the initial auth check is in progress */
  loading: boolean;
  /** Log in with credentials; returns the user on success, throws on failure */
  login: (email: string, password: string, portal: 'recruiter' | 'admin') => Promise<AuthUser>;
  /** Log out the current user, revoke token, redirect to login */
  logout: () => Promise<void>;
  /** Re-validate the current token against the server */
  checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: async () => { throw new Error('AuthProvider not mounted'); },
  logout: async () => { throw new Error('AuthProvider not mounted'); },
  checkAuth: async () => { throw new Error('AuthProvider not mounted'); },
});

export default AuthContext;
