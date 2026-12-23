/** POST /feedback, written by hand from nivida-backend/docs/api-contracts.md. */
export type FeedbackReason = 'wrong_area' | 'wrong_work' | 'too_big' | 'too_small' | 'other';

/** The user's answer on one tender. */
export interface FeedbackAnswer {
  relevant: boolean;
  /** Only with Not relevant, and optional. */
  reason?: FeedbackReason;
}

export interface FeedbackInput extends FeedbackAnswer {
  tender_id: number;
}

export interface FeedbackResult {
  tender_id: number;
  relevant: boolean;
  recorded_at: string;
}
