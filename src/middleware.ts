import { NextResponse, type NextRequest } from 'next/server';

import { guardRedirect, SESSION_COOKIE } from '@/features/auth';

/**
 * Redirects before a page loads (frontend-lld.md, section 6): a signed-out user goes to
 * /login?next=<the page>, a non-admin on /admin and a signed-in user on / go to /dashboard. The backend still checks
 * the session on every request; this only saves a round trip and a flash of the wrong page.
 */
export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const target = guardRedirect(
    pathname,
    search,
    request.cookies.get(SESSION_COOKIE)?.value,
    Date.now(),
  );
  return target ? NextResponse.redirect(new URL(target, request.url)) : NextResponse.next();
}

export const config = {
  matcher: [
    '/',
    '/onboarding/:path*',
    '/dashboard/:path*',
    '/tenders/:path*',
    '/saved/:path*',
    '/settings/:path*',
    '/admin/:path*',
  ],
};
