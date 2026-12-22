import { Button } from '@/components/atoms/Button';
import { Skeleton } from '@/components/atoms/Skeleton';
import { StatusBadge, type RunStatus } from '@/components/molecules/StatusBadge';
import { cn } from '@/lib/cn';
import { formatDateIST } from '@/lib/format';

import { TABLE_CARD, TD, TH, TR } from '../shared/table';

/** One run as GET /admin/sources/{id}/runs returns it (api-contracts.md, Admin). */
export interface RunRow {
  id: number;
  started_at: string;
  finished_at: string;
  status: RunStatus;
  /** The bot-detection classifier result, or null. */
  detail: string | null;
  found: number;
  new: number;
  error: string | null;
}

export interface RunsTableProps {
  runs: RunRow[];
  loading?: boolean;
  hasMore?: boolean;
  loadingMore?: boolean;
  onLoadMore: () => void;
}

/** Classifier results in words (collector.md, Handling Bot Detection). */
const DETAIL: Record<string, string> = {
  ok: 'OK',
  rate_limited: 'Rate limited',
  js_required: 'Needs JavaScript',
  blocked: 'Blocked',
  captcha: 'Captcha',
  layout_changed: 'Layout changed',
  error: 'Error',
};

/** "4 s", "1 min 5 s". */
export function formatDuration(startedAt: string, finishedAt: string): string {
  const seconds = Math.max(0, Math.round((Date.parse(finishedAt) - Date.parse(startedAt)) / 1000));
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return rest ? `${minutes} min ${rest} s` : `${minutes} min`;
}

const LOADING_ROWS = 5;
const COLUMNS: { label: string; numeric?: boolean }[] = [
  { label: 'Started' },
  { label: 'Took', numeric: true },
  { label: 'Status' },
  { label: 'Detail' },
  { label: 'Found', numeric: true },
  { label: 'New', numeric: true },
  { label: 'Error' },
];

const NUM = 'nv-num whitespace-nowrap text-right';
const DASH = <span className="text-ink-muted">–</span>;

/** Collection runs of one source, newest first (design-system.md, RunsTable). */
export function RunsTable({
  runs,
  loading = false,
  hasMore = false,
  loadingMore = false,
  onLoadMore,
}: RunsTableProps) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className={cn(TABLE_CARD, 'w-full')}>
        <table className="w-full border-collapse" aria-busy={loading || undefined}>
          <caption className="sr-only">Collection runs, newest first</caption>
          <thead>
            <tr>
              {COLUMNS.map((column) => (
                <th
                  key={column.label}
                  scope="col"
                  className={cn(TH, column.numeric && 'text-right')}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: LOADING_ROWS }, (_, row) => (
                  <tr key={row} className={TR}>
                    {COLUMNS.map((column) => (
                      <td key={column.label} className={TD}>
                        <Skeleton />
                      </td>
                    ))}
                  </tr>
                ))
              : runs.map((run) => (
                  <tr key={run.id} className={TR}>
                    <td className={cn(TD, 'whitespace-nowrap')}>
                      <time dateTime={run.started_at}>{formatDateIST(run.started_at)}</time>
                    </td>
                    <td className={cn(TD, NUM)}>
                      {formatDuration(run.started_at, run.finished_at)}
                    </td>
                    <td className={TD}>
                      <StatusBadge kind="run" status={run.status} />
                    </td>
                    <td className={TD}>
                      {run.detail === null ? DASH : (DETAIL[run.detail] ?? run.detail)}
                    </td>
                    <td className={cn(TD, NUM)}>{run.found}</td>
                    <td className={cn(TD, NUM)}>{run.new}</td>
                    <td className={cn(TD, run.error && 'text-danger')}>
                      {/* Room for the message before it wraps, so it does not break word by word. */}
                      {run.error ? <p className="w-max max-w-sm">{run.error}</p> : DASH}
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
      {hasMore && !loading && (
        <Button
          variant="secondary"
          loading={loadingMore}
          loadingLabel="Loading…"
          onClick={onLoadMore}
        >
          Load more runs
        </Button>
      )}
    </div>
  );
}
