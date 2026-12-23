import type { FeedbackAnswer } from './types';

/**
 * The message after an accepted answer. Nothing after a plain Not relevant: the reasons are open
 * then, and on a phone the toast would cover them.
 */
export function feedbackThanks({ relevant, reason }: FeedbackAnswer): string | undefined {
  if (relevant) return 'Thanks, we will show you more tenders like this.';
  return reason ? 'Thanks, you will see fewer tenders like this.' : undefined;
}
