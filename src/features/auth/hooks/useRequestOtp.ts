import { useMutation } from '@tanstack/react-query';

import { authService } from '../services/auth.service';

/** Sends a 6-digit code to the email (POST /auth/otp/request). */
export function useRequestOtp() {
  return useMutation({ mutationFn: authService.requestOtp });
}
