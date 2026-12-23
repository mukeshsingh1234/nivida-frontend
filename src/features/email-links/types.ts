/** Shapes of the signed links in alert emails (nivida-backend/docs/api-contracts.md). */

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
