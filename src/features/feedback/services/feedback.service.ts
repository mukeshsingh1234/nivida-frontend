import { api } from '@/lib/api-client';

import type { FeedbackInput, FeedbackResult } from '../types';

/** POST /feedback (nivida-backend/docs/api-contracts.md). The latest answer wins. */
export const feedbackService = {
  give: (input: FeedbackInput) =>
    api<FeedbackResult>('/feedback', { method: 'POST', body: JSON.stringify(input) }),
};
