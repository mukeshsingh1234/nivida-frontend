import { api } from '@/lib/api-client';

import type {
  Me,
  OtpRequestInput,
  OtpRequestResult,
  OtpVerifyInput,
  OtpVerifyResult,
  UpdateMeInput,
} from '../types';

/** One function per Accounts endpoint (nivida-backend/docs/api-contracts.md). */
export const authService = {
  requestOtp: (input: OtpRequestInput) =>
    api<OtpRequestResult>('/auth/otp/request', { method: 'POST', body: JSON.stringify(input) }),

  verifyOtp: (input: OtpVerifyInput) =>
    api<OtpVerifyResult>('/auth/otp/verify', { method: 'POST', body: JSON.stringify(input) }),

  logout: () => api<void>('/auth/logout', { method: 'POST' }),

  me: (signal?: AbortSignal) => api<Me>('/me', { signal }),

  updateMe: (input: UpdateMeInput) =>
    api<Me>('/me', { method: 'PATCH', body: JSON.stringify(input) }),
};
