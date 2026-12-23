/** Query keys for onboarding (frontend-lld.md, section 6). */
export const onboardingKeys = {
  profile: ['business_profile'] as const,
  channels: ['channels'] as const,
  /** The lists a new profile changes. Features do not import each other. */
  affected: ['recommendations'] as const,
};
