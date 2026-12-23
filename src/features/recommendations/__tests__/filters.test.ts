import { describe, expect, it } from 'vitest';

import { filtersFromParams, filtersToQuery } from '../filters';

describe('recommendation filters', () => {
  it('goes from the URL to filters and back', () => {
    const query = 'state=UK&min_value=0&max_value=50000000&closing_within_days=14';
    const filters = filtersFromParams(new URLSearchParams(query));
    expect(filters).toEqual({
      state: 'UK',
      min_value: 0,
      max_value: 50_000_000,
      closing_within_days: 14,
    });
    expect(filtersToQuery(filters)).toBe(query);
  });

  it('ignores anything in the URL that is not a filter', () => {
    const params = new URLSearchParams('state=uk;drop&min_value=-1&max_value=5cr&page=2');
    expect(filtersFromParams(params)).toEqual({});
    expect(filtersToQuery({})).toBe('');
  });
});
