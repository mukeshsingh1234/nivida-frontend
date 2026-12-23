import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { onboardingKeys } from '../keys';
import { onboardingService } from '../services/onboarding.service';

/** The user's alert channels (GET /me/channels). */
export function useChannels({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: onboardingKeys.channels,
    queryFn: ({ signal }) => onboardingService.listChannels(signal),
    enabled,
  });
}

/** Adds a channel; the backend sends a 6-digit code to it. Then reloads the list. */
export function useAddChannel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: onboardingService.addChannel,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: onboardingKeys.channels }),
  });
}

/** Checks the code sent to a channel, then reloads the list. */
export function useVerifyChannel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: onboardingService.verifyChannel,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: onboardingKeys.channels }),
  });
}
