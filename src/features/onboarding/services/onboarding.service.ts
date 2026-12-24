import { api } from '@/lib/api-client';

import type {
  AddChannelInput,
  AddChannelResult,
  BusinessProfile,
  BusinessProfileInput,
  Channel,
  ChannelState,
  UpdateChannelInput,
  VerifyChannelResult,
} from '../types';

/** One function per endpoint of the business profile and the alert channels (nivida-backend/docs/api-contracts.md). */
export const onboardingService = {
  getProfile: (signal?: AbortSignal) => api<BusinessProfile>('/me/business_profile', { signal }),

  saveProfile: (input: BusinessProfileInput) =>
    api<BusinessProfile>('/me/business_profile', { method: 'PUT', body: JSON.stringify(input) }),

  listChannels: (signal?: AbortSignal) => api<{ items: Channel[] }>('/me/channels', { signal }),

  addChannel: (input: AddChannelInput) =>
    api<AddChannelResult>('/me/channels', { method: 'POST', body: JSON.stringify(input) }),

  verifyChannel: ({ id, code }: { id: number; code: string }) =>
    api<VerifyChannelResult>(`/me/channels/${id}/verify`, {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),

  updateChannel: ({ id, ...change }: UpdateChannelInput) =>
    api<ChannelState>(`/me/channels/${id}`, { method: 'PATCH', body: JSON.stringify(change) }),

  removeChannel: (id: number) => api<void>(`/me/channels/${id}`, { method: 'DELETE' }),
};
