import { QueryClient } from '@tanstack/react-query';

import { ApiError } from './api-client';

/** Cache defaults from frontend-lld.md, section 3.1. */
export const STALE_TIME_MS = 60_000;
export const GC_TIME_MS = 10 * 60_000;
export const MAX_RETRIES = 2;

/**
 * Retry a network error (timeout, no connection) or a 5xx at most twice.
 * Never retry a 4xx: sending the same wrong request again will not help.
 */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (failureCount >= MAX_RETRIES) return false;
  if (error instanceof ApiError) return error.isNetworkError || error.status >= 500;
  return false;
}

/** Exponential backoff: 1 s, 2 s, 4 s... capped at 30 s. */
export function retryDelay(attemptIndex: number): number {
  return Math.min(1000 * 2 ** attemptIndex, 30_000);
}

export function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: STALE_TIME_MS,
        gcTime: GC_TIME_MS,
        refetchOnWindowFocus: true,
        retry: shouldRetry,
        retryDelay,
      },
      mutations: {
        // Mutations are not retried automatically: the user retries from the toast.
        retry: false,
      },
    },
  });
}
