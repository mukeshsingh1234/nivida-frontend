import { api } from '@/lib/api-client';

import type { FeedbackInput, FeedbackResult } from '../types';

/** POST /feedback and POST /me/feedback/reset (nivida-backend/docs/api-contracts.md). */
export const feedbackService = {
  give: (input: FeedbackInput) =>
    api<FeedbackResult>('/feedback', { method: 'POST', body: JSON.stringify(input) }),

  reset: () => api<void>('/me/feedback/reset', { method: 'POST' }),
};
