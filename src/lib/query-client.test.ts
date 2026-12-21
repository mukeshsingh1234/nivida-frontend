import { describe, expect, it } from 'vitest';

import { ApiError } from './api-client';
import {
  GC_TIME_MS,
  makeQueryClient,
  retryDelay,
  shouldRetry,
  STALE_TIME_MS,
} from './query-client';

const apiError = (status: number, code = 'X') => new ApiError(status, code, 'message');

describe('shouldRetry', () => {
  it('retries network errors and timeouts twice', () => {
    const error = apiError(0, 'NETWORK_ERROR');
    expect(shouldRetry(0, error)).toBe(true);
    expect(shouldRetry(1, error)).toBe(true);
    expect(shouldRetry(2, error)).toBe(false);
  });

  it('retries 5xx twice', () => {
    expect(shouldRetry(0, apiError(500))).toBe(true);
    expect(shouldRetry(1, apiError(503))).toBe(true);
    expect(shouldRetry(2, apiError(500))).toBe(false);
  });

  it('never retries 4xx', () => {
    for (const status of [400, 401, 403, 404, 409, 410, 422, 429]) {
      expect(shouldRetry(0, apiError(status))).toBe(false);
    }
  });

  it('does not retry errors that are not ApiError', () => {
    expect(shouldRetry(0, new Error('bug'))).toBe(false);
  });
});

describe('retryDelay', () => {
  it('backs off exponentially up to 30 seconds', () => {
    expect(retryDelay(0)).toBe(1000);
    expect(retryDelay(1)).toBe(2000);
    expect(retryDelay(10)).toBe(30_000);
  });
});

describe('makeQueryClient', () => {
  it('uses the cache defaults from the LLD', () => {
    const { queries, mutations } = makeQueryClient().getDefaultOptions();
    expect(STALE_TIME_MS).toBe(60_000);
    expect(GC_TIME_MS).toBe(600_000);
    expect(queries?.staleTime).toBe(STALE_TIME_MS);
    expect(queries?.gcTime).toBe(GC_TIME_MS);
    expect(queries?.refetchOnWindowFocus).toBe(true);
    expect(queries?.retry).toBe(shouldRetry);
    expect(mutations?.retry).toBe(false);
  });
});
