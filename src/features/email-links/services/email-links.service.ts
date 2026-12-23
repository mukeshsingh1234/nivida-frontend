import { api } from '@/lib/api-client';

import type {
  FeedbackLinkInfo,
  FeedbackLinkReason,
  FeedbackLinkResult,
  UnsubscribeInfo,
  UnsubscribeScope,
} from '../types';

/** The public endpoints behind the links of an alert email: no login, the token is the proof. */
export const emailLinksService = {
  feedbackInfo: (token: string, signal?: AbortSignal) =>
    api<FeedbackLinkInfo>(`/f/${encodeURIComponent(token)}`, { signal }),

  confirmFeedback: (token: string, reason?: FeedbackLinkReason) =>
    api<FeedbackLinkResult>(`/f/${encodeURIComponent(token)}`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),

  unsubscribeInfo: (token: string, signal?: AbortSignal) =>
    api<UnsubscribeInfo>(`/u/${encodeURIComponent(token)}`, { signal }),

  unsubscribe: (token: string, scope: UnsubscribeScope) =>
    api<{ message: string }>(`/u/${encodeURIComponent(token)}`, {
      method: 'POST',
      body: JSON.stringify({ scope }),
    }),
};
