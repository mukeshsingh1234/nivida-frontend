import { useQuery } from '@tanstack/react-query';

import { ApiError } from '@/lib/api-client';

import { onboardingKeys } from '../keys';
import { onboardingService } from '../services/onboarding.service';
import type { BusinessProfile } from '../types';

/**
 * The saved paragraph and filters, or null when there are none yet. The contract does not say what
 * GET answers then, so a 404 is read as "none yet".
 */
export function useBusinessProfile() {
  return useQuery({
    queryKey: onboardingKeys.profile,
    queryFn: async ({ signal }): Promise<BusinessProfile | null> => {
      try {
        return await onboardingService.getProfile(signal);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
      }
    },
  });
}
