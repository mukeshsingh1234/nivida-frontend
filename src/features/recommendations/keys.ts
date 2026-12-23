import type { RecommendationFilters } from './types';

/** Query keys for the feed (frontend-lld.md, section 6). */
export const recommendationKeys = {
  all: ['recommendations'] as const,
  list: (filters: RecommendationFilters) => ['recommendations', filters] as const,
};
