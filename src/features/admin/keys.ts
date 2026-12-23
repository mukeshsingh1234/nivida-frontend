/** Query keys for the admin feature (frontend-lld.md, section 6). */
export const adminKeys = {
  all: ['admin'] as const,
  sources: ['admin', 'sources'] as const,
  runs: (sourceId: number) => ['admin', 'runs', sourceId] as const,
  failedJobs: ['admin', 'dlq'] as const,
  metrics: ['admin', 'metrics'] as const,
};
