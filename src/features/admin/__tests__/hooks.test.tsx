import { QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';

import { makeQueryClient } from '@/lib/query-client';

import { apiUrl } from '../../../../tests/mocks/api';
import { adminFixtures } from '../../../../tests/mocks/fixtures';
import { server } from '../../../../tests/mocks/server';
import { useCreateSource } from '../hooks/useCreateSource';
import { useSetSourceStatus } from '../hooks/useSetSourceStatus';
import { useSourceRuns } from '../hooks/useSourceRuns';
import { useSources } from '../hooks/useSources';
import { adminKeys } from '../keys';
import type { SourceList } from '../types';

function setup() {
  const queryClient = makeQueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return { queryClient, wrapper };
}

describe('admin hooks', () => {
  it('useSources caches the list under ["admin","sources"]', async () => {
    const { queryClient, wrapper } = setup();
    const { result } = renderHook(() => useSources(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(queryClient.getQueryData(adminKeys.sources)).toEqual({
      items: [adminFixtures.uktenders],
    });
  });

  it('useCreateSource marks the list stale', async () => {
    const { queryClient, wrapper } = setup();
    queryClient.setQueryData(adminKeys.sources, { items: [] });
    const { result } = renderHook(() => useCreateSource(), { wrapper });
    act(() =>
      result.current.mutate({
        name: 'cppp',
        type: 'website',
        base_url: 'https://eprocure.gov.in',
        schedule: '30 */3 * * *',
        settings: {},
      }),
    );
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(queryClient.getQueryState(adminKeys.sources)?.isInvalidated).toBe(true);
  });

  it('useSetSourceStatus puts the updated source in the cached list', async () => {
    const { queryClient, wrapper } = setup();
    const other = { ...adminFixtures.uktenders, id: 4, name: 'gem' };
    queryClient.setQueryData(adminKeys.sources, { items: [adminFixtures.uktenders, other] });
    const { result } = renderHook(() => useSetSourceStatus(), { wrapper });
    act(() => result.current.mutate({ id: 3, status: 'paused' }));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    const list = queryClient.getQueryData<SourceList>(adminKeys.sources);
    expect(list?.items.map((source) => [source.id, source.status])).toEqual([
      [3, 'paused'],
      [4, 'active'],
    ]);
  });

  it('useSetSourceStatus leaves an empty cache alone', async () => {
    const { queryClient, wrapper } = setup();
    const { result } = renderHook(() => useSetSourceStatus(), { wrapper });
    act(() => result.current.mutate({ id: 3, status: 'paused' }));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(queryClient.getQueryData(adminKeys.sources)).toBeUndefined();
  });

  it('useSourceRuns follows next_cursor page by page', async () => {
    server.use(
      http.get(apiUrl('/admin/sources/:id/runs'), ({ request }) => {
        const cursor = new URL(request.url).searchParams.get('cursor');
        return cursor
          ? HttpResponse.json({ items: [{ ...adminFixtures.run, id: 1 }], next_cursor: null })
          : HttpResponse.json({ items: [adminFixtures.run], next_cursor: 'page-2' });
      }),
    );
    const { wrapper } = setup();
    const { result } = renderHook(() => useSourceRuns(3), { wrapper });
    await waitFor(() => expect(result.current.hasNextPage).toBe(true));
    await act(() => result.current.fetchNextPage());
    await waitFor(() => expect(result.current.hasNextPage).toBe(false));
    expect(result.current.data?.pages.flatMap((page) => page.items.map((run) => run.id))).toEqual([
      7781, 1,
    ]);
  });

  it('useSourceRuns does not ask for an invalid id', () => {
    const { wrapper } = setup();
    const { result } = renderHook(() => useSourceRuns(Number.NaN), { wrapper });
    expect(result.current.fetchStatus).toBe('idle');
  });
});
