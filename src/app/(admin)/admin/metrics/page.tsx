'use client';

import { TriangleAlert } from 'lucide-react';

import { Button } from '@/components/atoms/Button';
import { Link } from '@/components/atoms/Link';
import { Skeleton } from '@/components/atoms/Skeleton';
import { EmptyState } from '@/components/molecules/EmptyState';
import { MetricTiles, type MetricTile } from '@/components/molecules/MetricTiles';
import { useMetrics, type AdminMetrics } from '@/features/admin';
import { ApiError, CLIENT_ERROR } from '@/lib/api-client';
import { formatDateIST, formatINR } from '@/lib/format';

const count = new Intl.NumberFormat('en-IN');
const percent = new Intl.NumberFormat('en-IN', { style: 'percent', maximumFractionDigits: 1 });

const toTiles = (metrics: AdminMetrics): MetricTile[] => [
  {
    label: 'Sources failing',
    value: count.format(metrics.sources_failing.length),
    alert: metrics.sources_failing.length > 0,
    note: metrics.sources_failing.length ? (
      <>
        {metrics.sources_failing.join(', ')}. <Link href="/admin/sources">Open sources</Link>
      </>
    ) : (
      'All sources work.'
    ),
  },
  {
    label: 'Failed jobs',
    value: count.format(metrics.dead_jobs),
    alert: metrics.dead_jobs > 0,
    note: metrics.dead_jobs ? (
      <Link href="/admin/dlq">Open failed jobs</Link>
    ) : (
      'Every job went through.'
    ),
  },
  {
    label: 'Jobs waiting',
    value: count.format(metrics.queue_pending),
    note: 'In the queue now.',
  },
  {
    label: 'Alerts sent',
    value: count.format(metrics.alerts_sent_24h),
    note: 'In the last 24 hours.',
  },
  {
    label: 'Alerts that failed',
    value: percent.format(metrics.alert_failure_rate_24h),
    note: 'In the last 24 hours.',
  },
  {
    label: 'AI cost today',
    value:
      metrics.ai_cost_today_rupees === null
        ? 'Not measured'
        : formatINR(metrics.ai_cost_today_rupees, { exact: true }),
  },
  { label: 'Users', value: count.format(metrics.users) },
];

/** The state of the system in a few numbers (frontend-lld.md, section 4). */
export default function MetricsPage() {
  const metrics = useMetrics();
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-h1 text-ink">Metrics</h1>
        {metrics.data ? (
          <p className="text-body text-ink-muted">
            Updated {formatDateIST(new Date(metrics.dataUpdatedAt))}. Refreshes every minute.
          </p>
        ) : null}
      </div>
      {metrics.data ? (
        <MetricTiles tiles={toTiles(metrics.data)} />
      ) : metrics.isError ? (
        <EmptyState
          icon={TriangleAlert}
          title="Could not load the metrics"
          error
          action={
            <Button variant="secondary" onClick={() => void metrics.refetch()}>
              Try again
            </Button>
          }
        >
          {metrics.error instanceof ApiError
            ? metrics.error.message
            : CLIENT_ERROR.INTERNAL_ERROR.message}
        </EmptyState>
      ) : (
        <div role="status" aria-busy="true" aria-label="Loading metrics" className="h-40">
          <Skeleton shape="block" />
        </div>
      )}
    </div>
  );
}
