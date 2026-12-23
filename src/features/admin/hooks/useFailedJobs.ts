import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { ApiError } from '@/lib/api-client';

import { adminKeys } from '../keys';
import { adminService } from '../services/admin.service';

/** Jobs that failed every try (GET /admin/dlq). */
export function useFailedJobs() {
  return useQuery({
    queryKey: adminKeys.failedJobs,
    queryFn: ({ signal }) => adminService.listFailedJobs(signal),
  });
}

/**
 * Puts failed jobs back in the queue, one request after another: the API takes one job at a time.
 * A job the backend refuses (for example one already replayed) does not stop the rest; a server or
 * network failure does. Then the list is loaded again, and the first error is thrown.
 */
export function useReplayJobs() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (ids: number[]) => {
      let firstError: unknown;
      for (const id of ids) {
        try {
          await adminService.replayJob(id);
        } catch (error) {
          firstError ??= error;
          const refused = error instanceof ApiError && error.status >= 400 && error.status < 500;
          if (!refused || error.status === 401 || error.status === 429) break;
        }
      }
      if (firstError) throw firstError;
    },
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: adminKeys.failedJobs }),
        queryClient.invalidateQueries({ queryKey: adminKeys.metrics }),
      ]),
  });
}
