import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Next.js Edge Middleware for fast pre-render auth redirects.
 *
 * Since we use Bearer tokens stored in localStorage (not httpOnly cookies),
 * we can't read the actual token on the server/edge. Instead, we use a
 * lightweight "auth-indicator" cookie that the frontend sets on login
 * and clears on logout. This provides:
 *
 *   1. Fast redirect for unauthenticated users hitting /dashboard/*
 *   2. Redirect authenticated users away from /login
 *
 * The REAL auth validation still happens client-side in AuthProvider
 * via GET /auth/user — this middleware is just a UX optimisation.
 */

const AUTH_COOKIE = 'auth_indicator';

/** Routes that require authentication */
const PROTECTED_PREFIXES = ['/dashboard'];

/** Routes that should redirect if already authenticated */
const GUEST_ONLY = ['/login'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasAuthIndicator = request.cookies.has(AUTH_COOKIE);

  // Unauthenticated user trying to access protected routes → login
  const isProtected = PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  if (isProtected && !hasAuthIndicator) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Authenticated user trying to access guest-only routes → dashboard
  const isGuestOnly = GUEST_ONLY.some((path) => pathname === path);
  if (isGuestOnly && hasAuthIndicator) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Match dashboard and login routes, exclude static assets and API routes
  matcher: ['/dashboard/:path*', '/login'],
};
