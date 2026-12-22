import { useQuery } from '@tanstack/react-query';

import { adminKeys } from '../keys';
import { adminService } from '../services/admin.service';

/** All portal sources with their health (GET /admin/sources). */
export function useSources() {
  return useQuery({
    queryKey: adminKeys.sources,
    queryFn: ({ signal }) => adminService.listSources(signal),
  });
}
