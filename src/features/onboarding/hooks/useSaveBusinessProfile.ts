import { useMutation } from '@tanstack/react-query';

import { onboardingService } from '../services/onboarding.service';

/** Saves the business paragraph and filters (PUT /me/business_profile). */
export function useSaveBusinessProfile() {
  return useMutation({ mutationFn: onboardingService.saveProfile });
}
