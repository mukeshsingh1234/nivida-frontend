import { describe, expect, it } from 'vitest';

import { INDIAN_STATES } from './states';

describe('INDIAN_STATES', () => {
  it('has the 28 states and 8 union territories, each with its own 2-letter code', () => {
    expect(INDIAN_STATES).toHaveLength(36);
    expect(new Set(INDIAN_STATES.map((state) => state.code)).size).toBe(36);
    expect(INDIAN_STATES.every((state) => /^[A-Z]{2}$/.test(state.code))).toBe(true);
  });

  it('is sorted by name and has the codes api-contracts.md shows', () => {
    const names = INDIAN_STATES.map((state) => state.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    expect(INDIAN_STATES).toContainEqual({ code: 'UK', name: 'Uttarakhand' });
    expect(INDIAN_STATES).toContainEqual({ code: 'UP', name: 'Uttar Pradesh' });
  });
});
