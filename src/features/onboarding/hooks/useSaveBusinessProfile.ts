import { useMutation, useQueryClient } from '@tanstack/react-query';

import { onboardingKeys } from '../keys';
import { onboardingService } from '../services/onboarding.service';

/** Saves the business paragraph and filters (PUT /me/business_profile). */
export function useSaveBusinessProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: onboardingService.saveProfile,
    onSuccess: (profile) => {
      queryClient.setQueryData(onboardingKeys.profile, profile);
      return queryClient.invalidateQueries({ queryKey: onboardingKeys.affected });
    },
  });
}
