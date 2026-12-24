import { useMutation, useQueryClient } from '@tanstack/react-query';

import { onboardingKeys } from '../keys';
import { onboardingService } from '../services/onboarding.service';
import type { Channel, ChannelChange } from '../types';

const CHANGE_KEY = ['channels', 'change'] as const;

export interface UpdateChannelsInput {
  /** One channel, or every channel that is on for "Stop all alerts". */
  ids: number[];
  change: ChannelChange;
}

/**
 * Turns alerts on or off, or changes when they come. The control moves at once and goes back if the
 * request fails; afterwards the list is loaded again. The API takes one channel per request.
 */
export function useUpdateChannels() {
  const queryClient = useQueryClient();
  const edit = (update: (channel: Channel) => Channel) =>
    queryClient.setQueryData<{ items: Channel[] }>(
      onboardingKeys.channels,
      (data) => data && { ...data, items: data.items.map(update) },
    );
  return useMutation({
    mutationKey: CHANGE_KEY,
    // One tap after another, so the last one wins.
    scope: { id: 'channel-change' },
    mutationFn: async ({ ids, change }: UpdateChannelsInput) => {
      const results = await Promise.allSettled(
        ids.map((id) => onboardingService.updateChannel({ id, ...change })),
      );
      const failed = results.find((result) => result.status === 'rejected');
      if (failed) throw failed.reason;
    },
    onMutate: async ({ ids, change }) => {
      await queryClient.cancelQueries({ queryKey: onboardingKeys.channels });
      const before = queryClient.getQueryData<{ items: Channel[] }>(onboardingKeys.channels);
      edit((channel) => (ids.includes(channel.id) ? { ...channel, ...change } : channel));
      return { before: before?.items ?? [] };
    },
    // Only what this change touched goes back. A list of which only some failed is put right by the reload.
    onError: (_error, { ids, change }, context) =>
      edit((channel) => {
        const old = context?.before.find(({ id }) => id === channel.id);
        if (!old || !ids.includes(channel.id)) return channel;
        return {
          ...channel,
          ...(change.enabled === undefined ? {} : { enabled: old.enabled }),
          ...(change.timing === undefined ? {} : { timing: old.timing }),
        };
      }),
    onSettled: () => {
      // A later tap is still being sent: its own reload will bring the final state.
      if (queryClient.isMutating({ mutationKey: CHANGE_KEY }) > 1) return;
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
