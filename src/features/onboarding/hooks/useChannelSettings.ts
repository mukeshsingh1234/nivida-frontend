import { useMutation, useQueryClient } from '@tanstack/react-query';

import { onboardingKeys } from '../keys';
import { onboardingService } from '../services/onboarding.service';
import type { Channel } from '../types';

const SWITCH_KEY = ['channels', 'switch'] as const;

export interface SetChannelsEnabledInput {
  /** One channel, or every channel that is on for "Stop all alerts". */
  ids: number[];
  enabled: boolean;
}

/**
 * Turns alerts on or off. The switch moves at once and goes back if the request fails; afterwards
 * the list is loaded again. The API takes one channel per request.
 */
export function useSetChannelsEnabled() {
  const queryClient = useQueryClient();
  const show = (ids: number[], enabled: boolean) =>
    queryClient.setQueryData<{ items: Channel[] }>(
      onboardingKeys.channels,
      (data) =>
        data && {
          ...data,
          items: data.items.map((item) => (ids.includes(item.id) ? { ...item, enabled } : item)),
        },
    );
  return useMutation({
    mutationKey: SWITCH_KEY,
    // One tap after another, so the last one wins.
    scope: { id: 'channel-switch' },
    mutationFn: async ({ ids, enabled }: SetChannelsEnabledInput) => {
      const results = await Promise.allSettled(
        ids.map((id) => onboardingService.setChannelEnabled({ id, enabled })),
      );
      const failed = results.find((result) => result.status === 'rejected');
      if (failed) throw failed.reason;
    },
    onMutate: async ({ ids, enabled }) => {
      await queryClient.cancelQueries({ queryKey: onboardingKeys.channels });
      show(ids, enabled);
    },
    // A list of which only some failed is put right by the reload.
    onError: (_error, { ids, enabled }) => show(ids, !enabled),
    onSettled: () => {
      // A later tap is still being sent: its own reload will bring the final state.
      if (queryClient.isMutating({ mutationKey: SWITCH_KEY }) > 1) return;
      return queryClient.invalidateQueries({ queryKey: onboardingKeys.channels });
    },
  });
}

/** Removes a channel for good, then reloads the list. */
export function useRemoveChannel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: onboardingService.removeChannel,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: onboardingKeys.channels }),
  });
}
