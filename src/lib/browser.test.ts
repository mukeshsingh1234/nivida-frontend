import { describe, expect, it } from 'vitest';

import { currentPath, currentPathname, isBrowser } from './browser';

describe('browser helpers', () => {
  it('reads the current location', () => {
    window.history.pushState({}, '', '/saved?sort=closing');

    expect(isBrowser()).toBe(true);
    expect(currentPathname()).toBe('/saved');
    expect(currentPath()).toBe('/saved?sort=closing');
  });
});
