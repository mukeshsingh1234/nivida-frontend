export const DEFAULT_SIGNED_IN_PATH = '/dashboard';
export const ONBOARDING_PATH = '/onboarding';

/**
 * The page to open after sign-in, from the ?next= the API client or the middleware added.
 * Only a path inside this app is accepted, so a crafted link cannot send the user elsewhere.
 */
export function safeNextPath(next: string | null | undefined): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) {
    return DEFAULT_SIGNED_IN_PATH;
  }
  if (next === '/login' || next.startsWith('/login?')) return DEFAULT_SIGNED_IN_PATH;
  return next;
}

/** A new user goes to onboarding first; everyone else back to the page they came from. */
export function pathAfterSignIn(isNew: boolean, next: string | null | undefined): string {
  return isNew ? ONBOARDING_PATH : safeNextPath(next);
}
