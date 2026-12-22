import { describe, expect, it } from 'vitest';

import { pathAfterSignIn, safeNextPath } from '../next-path';

describe('safeNextPath', () => {
  it('keeps a path inside the app', () => {
    expect(safeNextPath('/tenders/42?tab=documents')).toBe('/tenders/42?tab=documents');
  });

  it.each([
    null,
    undefined,
    '',
    'https://evil.example',
    '//evil.example',
    '/\\evil.example',
    '/login',
    '/login?next=/x',
  ])('falls back to /dashboard for %s', (next) => {
    expect(safeNextPath(next)).toBe('/dashboard');
  });
});

describe('pathAfterSignIn', () => {
  it('opens onboarding for a new user, whatever next says', () => {
    expect(pathAfterSignIn(true, '/saved')).toBe('/onboarding');
  });

  it('goes back to next for a returning user', () => {
    expect(pathAfterSignIn(false, '/saved')).toBe('/saved');
    expect(pathAfterSignIn(false, null)).toBe('/dashboard');
  });
});
