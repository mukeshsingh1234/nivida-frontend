import { api } from '@/lib/api-client';

import { filtersToQuery } from '../filters';
import type { RecommendationFilters, RecommendationsPage } from '../types';

export const PAGE_SIZE = 20;

/** GET /recommendations and PUT, DELETE /tenders/{id}/save (nivida-backend/docs/api-contracts.md). */
export const recommendationsService = {
  list: (filters: RecommendationFilters, cursor?: string, signal?: AbortSignal) => {
    const params = new URLSearchParams(filtersToQuery(filters));
    if (filters.saved) params.set('saved', 'true');
    params.set('limit', String(PAGE_SIZE));
    if (cursor) params.set('cursor', cursor);
    return api<RecommendationsPage>(`/recommendations?${params.toString()}`, { signal });
  },

  save: (tenderId: number) => api<void>(`/tenders/${tenderId}/save`, { method: 'PUT' }),

  unsave: (tenderId: number) => api<void>(`/tenders/${tenderId}/save`, { method: 'DELETE' }),
};
