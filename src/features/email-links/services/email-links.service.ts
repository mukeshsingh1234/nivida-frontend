import { api } from '@/lib/api-client';

import type { FeedbackLinkResult, UnsubscribeInfo, UnsubscribeScope } from '../types';

/** The public endpoints behind the links of an alert email: no login, the token is the proof. */
export const emailLinksService = {
  confirmFeedback: (token: string) =>
    api<FeedbackLinkResult>(`/f/${encodeURIComponent(token)}`, { method: 'POST' }),

  unsubscribeInfo: (token: string, signal?: AbortSignal) =>
    api<UnsubscribeInfo>(`/u/${encodeURIComponent(token)}`, { signal }),

  unsubscribe: (token: string, scope: UnsubscribeScope) =>
    api<{ message: string }>(`/u/${encodeURIComponent(token)}`, {
      method: 'POST',
      body: JSON.stringify({ scope }),
    }),
};
