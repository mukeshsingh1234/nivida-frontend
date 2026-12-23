import { QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';

import { makeQueryClient } from '@/lib/query-client';

import { apiUrl } from '../../../../tests/mocks/api';
import { tenderFixtures } from '../../../../tests/mocks/fixtures';
import { server } from '../../../../tests/mocks/server';
import { isTenderId, useTender } from '../hooks/useTender';
import { tenderKeys } from '../keys';

function setup() {
  const queryClient = makeQueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return { queryClient, wrapper };
}

describe('tender hooks', () => {
  it('useTender caches the tender under ["tender", id]', async () => {
    const { queryClient, wrapper } = setup();
    const { result } = renderHook(() => useTender(90412), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(tenderKeys.detail(90412)).toEqual(['tender', 90412]);
    expect(queryClient.getQueryData(tenderKeys.detail(90412))).toEqual(tenderFixtures.tender);
  });

  it('useTender sends no request for an id the API cannot have', async () => {
    let calls = 0;
    server.use(
      http.get(apiUrl('/tenders/:id'), () => {
        calls += 1;
        return HttpResponse.json(tenderFixtures.tender);
      }),
    );
    const { wrapper } = setup();
    const { result } = renderHook(() => useTender(Number.NaN), { wrapper });
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(result.current.fetchStatus).toBe('idle');
    expect(calls).toBe(0);
  });

  it('isTenderId accepts only positive whole numbers', () => {
    expect(isTenderId(90412)).toBe(true);
    expect(isTenderId(0)).toBe(false);
    expect(isTenderId(-3)).toBe(false);
    expect(isTenderId(1.5)).toBe(false);
    expect(isTenderId(Number.NaN)).toBe(false);
  });
});
