import { useMutation, useQuery } from '@tanstack/react-query';

import { emailLinksKeys } from '../keys';
import { emailLinksService } from '../services/email-links.service';
import type { UnsubscribeScope } from '../types';

/** Records the answer of a one-tap feedback link. */
export function useConfirmFeedbackLink(token: string) {
  return useMutation({ mutationFn: () => emailLinksService.confirmFeedback(token) });
}

/** The channel an unsubscribe link belongs to. */
export function useUnsubscribeInfo(token: string) {
  return useQuery({
    queryKey: emailLinksKeys.unsubscribe(token),
    queryFn: ({ signal }) => emailLinksService.unsubscribeInfo(token, signal),
  });
}

/** Stops alerts on that channel, or on all channels. */
export function useUnsubscribe(token: string) {
  return useMutation({
    mutationFn: (scope: UnsubscribeScope) => emailLinksService.unsubscribe(token, scope),
  });
}
