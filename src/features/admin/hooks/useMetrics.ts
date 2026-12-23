import { useQuery } from '@tanstack/react-query';

import { adminKeys } from '../keys';
import { adminService } from '../services/admin.service';

export const METRICS_REFRESH_MS = 60_000;

/** The summary numbers of the admin screen, refreshed every minute (GET /admin/metrics). */
export function useMetrics() {
  return useQuery({
    queryKey: adminKeys.metrics,
    queryFn: ({ signal }) => adminService.metrics(signal),
    refetchInterval: METRICS_REFRESH_MS,
  });
}
