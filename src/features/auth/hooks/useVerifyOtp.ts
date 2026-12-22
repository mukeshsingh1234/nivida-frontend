import { useMutation, useQueryClient } from '@tanstack/react-query';

import { authKeys } from '../keys';
import { authService } from '../services/auth.service';

/** Checks the code and starts the session cookie (POST /auth/otp/verify). */
export function useVerifyOtp() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authService.verifyOtp,
    // A new user is signed in: anything cached for a previous session is stale.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: authKeys.me }),
  });
}
