import { api } from '@/lib/api-client';

import type {
  AdminMetrics,
  CreateSourceInput,
  FailedJob,
  ReplayResult,
  RunsPage,
  Source,
  SourceList,
  SourceStatus,
} from '../types';

export const RUNS_PAGE_SIZE = 20;

/** One function per Admin endpoint (nivida-backend/docs/api-contracts.md). */
export const adminService = {
  listSources: (signal?: AbortSignal) => api<SourceList>('/admin/sources', { signal }),

  createSource: (input: CreateSourceInput) =>
    api<Source>('/admin/sources', { method: 'POST', body: JSON.stringify(input) }),

  setSourceStatus: ({ id, status }: { id: number; status: SourceStatus }) =>
    api<Source>(`/admin/sources/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  listRuns: (sourceId: number, cursor?: string | null, signal?: AbortSignal) => {
    const query = new URLSearchParams({ limit: String(RUNS_PAGE_SIZE) });
    if (cursor) query.set('cursor', cursor);
    return api<RunsPage>(`/admin/sources/${sourceId}/runs?${query}`, { signal });
  },

  listFailedJobs: (signal?: AbortSignal) => api<{ items: FailedJob[] }>('/admin/dlq', { signal }),

  replayJob: (id: number) => api<ReplayResult>(`/admin/dlq/${id}/replay`, { method: 'POST' }),

  metrics: (signal?: AbortSignal) => api<AdminMetrics>('/admin/metrics', { signal }),
};
