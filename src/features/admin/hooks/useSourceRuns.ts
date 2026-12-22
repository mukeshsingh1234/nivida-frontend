import { useInfiniteQuery } from '@tanstack/react-query';

import { adminKeys } from '../keys';
import { adminService } from '../services/admin.service';

/** Collection runs of one source, newest first, 20 at a time (GET /admin/sources/{id}/runs). */
export function useSourceRuns(sourceId: number) {
  return useInfiniteQuery({
    queryKey: adminKeys.runs(sourceId),
    queryFn: ({ pageParam, signal }) => adminService.listRuns(sourceId, pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.next_cursor,
    enabled: Number.isSafeInteger(sourceId) && sourceId > 0,
  });
}
