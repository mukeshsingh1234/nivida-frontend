import { useInfiniteQuery } from '@tanstack/react-query';

import { recommendationKeys } from '../keys';
import { recommendationsService } from '../services/recommendations.service';
import type { RecommendationFilters } from '../types';

export const REFRESH_MS = 5 * 60_000;

/** The user's feed, 20 at a time; refreshed on window focus and every 5 minutes. */
export function useRecommendations(filters: RecommendationFilters) {
  return useInfiniteQuery({
    queryKey: recommendationKeys.list(filters),
    queryFn: ({ pageParam, signal }) => recommendationsService.list(filters, pageParam, signal),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.next_cursor ?? undefined,
    refetchInterval: REFRESH_MS,
  });
}
