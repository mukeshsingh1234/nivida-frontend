// @vitest-environment node
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';

import { config, middleware } from './middleware';

function request(path: string, cookie?: string) {
  return new NextRequest(new URL(path, 'http://localhost:3000'), {
    headers: cookie ? { cookie } : {},
  });
}

const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
const session = (role: string) =>
  `nv_session=${encode({ alg: 'HS256' })}.${encode({ role, exp: Date.now() / 1000 + 3600 })}.sig`;

describe('middleware', () => {
  it('sends a signed-out user to /login?next=', () => {
    const res = middleware(request('/tenders/42?tab=documents'));
    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toBe(
      'http://localhost:3000/login?next=%2Ftenders%2F42%3Ftab%3Ddocuments',
    );
  });

  it('sends a non-admin on /admin to /dashboard', () => {
    const res = middleware(request('/admin/sources', session('user')));
    expect(res.headers.get('location')).toBe('http://localhost:3000/dashboard');
  });

  it('lets a signed-in user through', () => {
    const res = middleware(request('/dashboard', session('user')));
    expect(res.headers.get('location')).toBeNull();
    expect(res.headers.get('x-middleware-next')).toBe('1');
  });

  it('runs on the landing page and the signed-in and admin routes only', () => {
    expect(config.matcher).toEqual([
      '/',
      '/onboarding/:path*',
      '/dashboard/:path*',
      '/tenders/:path*',
      '/saved/:path*',
      '/settings/:path*',
      '/admin/:path*',
    ]);
  });
});
