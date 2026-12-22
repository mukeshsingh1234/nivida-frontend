import { QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';

import { makeQueryClient } from '@/lib/query-client';

import { authFixtures } from '../../../../tests/mocks/fixtures';
import { useRequestOtp } from '../hooks/useRequestOtp';
import { useSession } from '../hooks/useSession';
import { useVerifyOtp } from '../hooks/useVerifyOtp';
import { authKeys } from '../keys';

function setup() {
  const queryClient = makeQueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return { queryClient, wrapper };
}

describe('auth hooks', () => {
  it('useSession caches GET /me under ["me"]', async () => {
    const { queryClient, wrapper } = setup();
    const { result } = renderHook(() => useSession(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(authFixtures.me);
    expect(queryClient.getQueryData(authKeys.me)).toEqual(authFixtures.me);
  });

  it('useRequestOtp returns the backend message', async () => {
    const { wrapper } = setup();
    const { result } = renderHook(() => useRequestOtp(), { wrapper });
    act(() => result.current.mutate({ email: 'owner@sharmabuilders.in' }));
    await waitFor(() => expect(result.current.data).toEqual(authFixtures.otpRequested));
  });

  it('useVerifyOtp marks ["me"] stale after sign-in', async () => {
    const { queryClient, wrapper } = setup();
    queryClient.setQueryData(authKeys.me, { ...authFixtures.me, name: 'Someone else' });
    const { result } = renderHook(() => useVerifyOtp(), { wrapper });
    act(() =>
      result.current.mutate({ email: 'owner@sharmabuilders.in', code: authFixtures.validCode }),
    );
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(queryClient.getQueryState(authKeys.me)?.isInvalidated).toBe(true);
  });
});
