import { useMutation } from '@tanstack/react-query';

import { LOGIN_PATH } from '@/lib/api-client';
import { navigateTo } from '@/lib/browser';

import { authService } from '../services/auth.service';

/**
 * Ends the session, then loads /login as a new page: that also empties the query cache, so the
 * next person on this device never sees data of the last one.
 */
export function useSignOut({ onError }: { onError?: (error: unknown) => void } = {}) {
  return useMutation({
    mutationFn: authService.logout,
    onSuccess: () => navigateTo(LOGIN_PATH),
    onError,
  });
}
