/** Shapes of the signed links in alert emails (nivida-backend/docs/api-contracts.md). */

/** GET /f/{token} */
export interface FeedbackLinkInfo {
  tender_id: number;
  title: string;
  relevant: boolean;
}

/** Optional in POST /f/{token}, for a Not relevant link. */
export type FeedbackLinkReason = 'wrong_area' | 'wrong_work' | 'too_big' | 'too_small' | 'other';

/** POST /f/{token} */
export interface FeedbackLinkResult {
  message: string;
  tender_id: number;
}

/** GET /u/{token} */
export interface UnsubscribeInfo {
  /** The address is masked: "o***@sharmabuilders.in". */
  channel: { type: 'email' | 'whatsapp'; address: string };
  already_unsubscribed: boolean;
}

/** POST /u/{token} */
export type UnsubscribeScope = 'channel' | 'all';
