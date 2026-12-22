import { useMutation, useQueryClient } from '@tanstack/react-query';

import { adminKeys } from '../keys';
import { adminService } from '../services/admin.service';
import type { SourceList } from '../types';

/**
 * Pauses or resumes a source (PATCH /admin/sources/{id}). Not optimistic: the backend sets
 * next_run_at, so the row changes once it answers, and the list is then reloaded.
 */
export function useSetSourceStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: adminService.setSourceStatus,
    onSuccess: (updated) => {
      queryClient.setQueryData<SourceList>(adminKeys.sources, (list) =>
        list
          ? { items: list.items.map((source) => (source.id === updated.id ? updated : source)) }
          : list,
      );
      return queryClient.invalidateQueries({ queryKey: adminKeys.sources });
    },
  });
}
