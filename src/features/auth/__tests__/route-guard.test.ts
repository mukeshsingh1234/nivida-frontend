import { describe, expect, it } from 'vitest';

import { guardRedirect, readSessionClaims } from '../route-guard';

const NOW = Date.parse('2026-12-22T10:00:00Z');
const LATER = NOW / 1000 + 3600;

/** A JWT-shaped token; the signature is not checked by the frontend. */
function token(payload: object): string {
  const encode = (value: object) =>
    btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.signature`;
}

const userToken = token({ sub: '812', role: 'user', exp: LATER });
const adminToken = token({ sub: '1', role: 'admin', exp: LATER });

describe('readSessionClaims', () => {
  it('reads role and expiry from the payload', () => {
    expect(readSessionClaims(adminToken)).toEqual({ role: 'admin', exp: LATER });
  });

  it.each([
    ['no token', undefined],
    ['not a JWT', 'abc'],
    ['bad base64', 'a.%%%.c'],
    ['not JSON', `a.${btoa('nope')}.c`],
    ['JSON null', `a.${btoa('null')}.c`],
    ['unknown role', token({ role: 'owner', exp: LATER })],
    ['no expiry', token({ role: 'user' })],
  ])('returns undefined for %s', (_name, value) => {
    expect(readSessionClaims(value)).toBeUndefined();
  });
});

describe('guardRedirect', () => {
  it('lets public pages through without a session', () => {
    for (const path of ['/', '/login', '/f/abc', '/u/abc', '/dev/components']) {
      expect(guardRedirect(path, '', undefined, NOW)).toBeUndefined();
    }
  });

  it('sends a signed-out user to /login with the page to come back to', () => {
    expect(guardRedirect('/tenders/42', '?tab=documents', undefined, NOW)).toBe(
      '/login?next=%2Ftenders%2F42%3Ftab%3Ddocuments',
    );
    expect(guardRedirect('/dashboard', '', 'garbage', NOW)).toBe('/login?next=%2Fdashboard');
  });

  it('treats an expired session as signed out', () => {
    const expired = token({ role: 'user', exp: NOW / 1000 - 1 });
    expect(guardRedirect('/saved', '', expired, NOW)).toBe('/login?next=%2Fsaved');
  });

  it('lets a signed-in user into the signed-in area', () => {
    for (const path of [
      '/onboarding',
      '/dashboard',
      '/tenders/1',
      '/saved',
      '/settings/channels',
    ]) {
      expect(guardRedirect(path, '', userToken, NOW)).toBeUndefined();
    }
  });

  it('sends a signed-in user from the landing page to /dashboard', () => {
    const expired = token({ role: 'user', exp: NOW / 1000 - 1 });
    expect(guardRedirect('/', '', userToken, NOW)).toBe('/dashboard');
    expect(guardRedirect('/', '', undefined, NOW)).toBeUndefined();
    expect(guardRedirect('/', '', expired, NOW)).toBeUndefined();
  });

  it('does not match a path that only starts with the same letters', () => {
    expect(guardRedirect('/savedsearch', '', undefined, NOW)).toBeUndefined();
  });

  it('sends a non-admin on /admin to /dashboard', () => {
    expect(guardRedirect('/admin/sources', '', userToken, NOW)).toBe('/dashboard');
  });

  it('sends a signed-out user on /admin to /login', () => {
    expect(guardRedirect('/admin', '', undefined, NOW)).toBe('/login?next=%2Fadmin');
  });

  it('lets an admin into /admin', () => {
    expect(guardRedirect('/admin/dlq', '', adminToken, NOW)).toBeUndefined();
  });
});
