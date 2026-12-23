import type { UserRole } from './types';

/** The session cookie the backend sets (api-contracts.md, Common rules). */
export const SESSION_COOKIE = 'nv_session';

export interface SessionClaims {
  role: UserRole;
  /** Expiry in seconds since the epoch. */
  exp: number;
}

function decodeBase64Url(value: string): string {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  return atob(base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '='));
}

/**
 * Reads role and expiry from the session JWT without checking the signature: the frontend has
 * no secret. It only decides redirects; the backend still verifies every request (401 / 403).
 */
export function readSessionClaims(token: string | undefined): SessionClaims | undefined {
  const payload = token?.split('.')[1];
  if (!payload) return undefined;
  try {
    const claims: unknown = JSON.parse(decodeBase64Url(payload));
    if (typeof claims !== 'object' || claims === null) return undefined;
    const { role, exp } = claims as Record<string, unknown>;
    if ((role !== 'user' && role !== 'admin') || typeof exp !== 'number') return undefined;
    return { role, exp };
  } catch {
    return undefined;
  }
}

/** Routes of the signed-in area (frontend-lld.md, section 4). */
export const SIGNED_IN_PREFIXES = ['/onboarding', '/dashboard', '/tenders', '/saved', '/settings'];
export const ADMIN_PREFIX = '/admin';

function under(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/**
 * Where middleware.ts sends a request, or undefined to let it through:
 * no valid session -> /login?next=<the page>, non-admin on /admin -> /dashboard,
 * a signed-in user on the landing page -> /dashboard.
 */
export function guardRedirect(
  pathname: string,
  search: string,
  token: string | undefined,
  nowMs: number,
): string | undefined {
  const claims = readSessionClaims(token);
  const signedIn = claims !== undefined && claims.exp * 1000 > nowMs;
  if (pathname === '/') return signedIn ? '/dashboard' : undefined;

  const isAdminRoute = under(pathname, ADMIN_PREFIX);
  const isSignedInRoute = isAdminRoute || SIGNED_IN_PREFIXES.some((p) => under(pathname, p));
  if (!isSignedInRoute) return undefined;

  if (!signedIn) {
    return `/login?next=${encodeURIComponent(`${pathname}${search}`)}`;
  }
  if (isAdminRoute && claims.role !== 'admin') return '/dashboard';
  return undefined;
}
