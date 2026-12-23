import { Button } from '@/components/atoms/Button';
import { Skeleton } from '@/components/atoms/Skeleton';
import { cn } from '@/lib/cn';
import { formatDateIST } from '@/lib/format';

import { TABLE_CARD, TD, TH, TR } from '../shared/table';

/** One item of GET /admin/dlq (api-contracts.md, Admin). */
export interface FailedJobRow {
  id: number;
  topic: string;
  attempts: number;
  last_error: string | null;
  failed_at: string;
}

export interface FailedJobsTableProps {
  jobs: FailedJobRow[];
  loading?: boolean;
  /** The jobs being replayed now. */
  replayingIds?: number[];
  onReplay: (job: FailedJobRow) => void;
}

const LOADING_ROWS = 5;
const COLUMNS = ['Failed', 'Job', 'Tries', 'Error', 'Action'];

/** Jobs that failed every try, newest first as the API sends them (design-system.md). */
export function FailedJobsTable({
  jobs,
  loading = false,
  replayingIds = [],
  onReplay,
}: FailedJobsTableProps) {
  return (
    <div className={TABLE_CARD}>
      <table className="w-full border-collapse" aria-busy={loading || undefined}>
        <caption className="sr-only">Failed jobs</caption>
        <thead>
          <tr>
            {COLUMNS.map((label) => (
              <th key={label} scope="col" className={cn(TH, label === 'Tries' && 'text-right')}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading
            ? Array.from({ length: LOADING_ROWS }, (_, row) => (
                <tr key={row} className={TR}>
                  {COLUMNS.map((label) => (
                    <td key={label} className={TD}>
                      <Skeleton />
                    </td>
                  ))}
                </tr>
              ))
            : jobs.map((job) => (
                <tr key={job.id} className={TR}>
                  <td className={cn(TD, 'whitespace-nowrap')}>
                    <time dateTime={job.failed_at}>{formatDateIST(job.failed_at)}</time>
                  </td>
                  <td className={cn(TD, 'whitespace-nowrap')}>
                    <span className="block text-mono">{job.topic}</span>
                    <span className="text-caption text-ink-muted">No. {job.id}</span>
                  </td>
                  <td className={cn(TD, 'nv-num text-right')}>{job.attempts}</td>
                  <td className={TD}>
                    {job.last_error ? (
                      <p className="w-max max-w-sm break-words text-danger">{job.last_error}</p>
                    ) : (
                      <span className="text-ink-muted">Not recorded</span>
                    )}
                  </td>
                  <td className={TD}>
                    <Button
                      variant="outline"
                      size="sm"
                      loading={replayingIds.includes(job.id)}
                      loadingLabel="Replaying…"
                      onClick={() => onReplay(job)}
                    >
                      Replay
                      <span className="sr-only">
                        : {job.topic}, number {job.id}
                      </span>
                    </Button>
                  </td>
                </tr>
              ))}
        </tbody>
      </table>
    </div>
  );
}
