import type { components } from '@/lib/api-types';

type Schemas = components['schemas'];

/** POST /feedback, generated from the backend OpenAPI document (npm run gen:api). */
export type FeedbackReason = Schemas['FeedbackReason'];
export type FeedbackResult = Schemas['FeedbackResult'];

/** The user's answer on one tender. */
export interface FeedbackAnswer {
  relevant: boolean;
  /** Only with Not relevant, and optional. */
  reason?: FeedbackReason;
}

export type FeedbackInput = FeedbackAnswer & Pick<Schemas['FeedbackInput'], 'tender_id'>;
