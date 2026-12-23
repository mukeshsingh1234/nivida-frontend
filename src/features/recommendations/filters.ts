import type { RecommendationFilters } from './types';

const NUMBERS = ['min_value', 'max_value', 'closing_within_days'] as const;

/** Reads the filters from the page URL. Anything that is not a valid filter is left out. */
export function filtersFromParams(params: URLSearchParams): RecommendationFilters {
  const filters: RecommendationFilters = {};
  const state = params.get('state');
  if (state && /^[A-Z]{2}$/.test(state)) filters.state = state;
  for (const name of NUMBERS) {
    const text = params.get(name) ?? '';
    if (/^\d+$/.test(text) && Number.isSafeInteger(Number(text))) filters[name] = Number(text);
  }
  return filters;
}

/** The filters as a query string without "?", for the page URL and for the API. */
export function filtersToQuery(filters: RecommendationFilters): string {
  const params = new URLSearchParams();
  if (filters.state) params.set('state', filters.state);
  for (const name of NUMBERS) {
    const value = filters[name];
    if (value !== undefined) params.set(name, String(value));
  }
  return params.toString();
}
