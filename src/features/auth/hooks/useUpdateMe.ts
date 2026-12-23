import { useMutation, useQueryClient } from '@tanstack/react-query';

import { authKeys } from '../keys';
import { authService } from '../services/auth.service';

/** Saves the name and mobile number; the Header shows the new name at once. */
export function useUpdateMe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authService.updateMe,
    onSuccess: (me) => queryClient.setQueryData(authKeys.me, me),
  });
}
