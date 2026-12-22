import { useMutation, useQueryClient } from '@tanstack/react-query';

import { adminKeys } from '../keys';
import { adminService } from '../services/admin.service';

/** Adds a portal source (POST /admin/sources), then reloads the list. */
export function useCreateSource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: adminService.createSource,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminKeys.sources }),
  });
}
