import { Button } from '@/components/atoms/Button';
import { Link } from '@/components/atoms/Link';
import { Skeleton } from '@/components/atoms/Skeleton';
import { StatusBadge, type RunStatus, type SourceStatus } from '@/components/molecules/StatusBadge';
import { cn } from '@/lib/cn';
import { formatDateIST } from '@/lib/format';

import { TABLE_CARD, TD, TH, TR } from '../shared/table';

/** One source as GET /admin/sources returns it (api-contracts.md, Admin). */
export interface SourceRow {
  id: number;
  name: string;
  type: 'website' | 'api_json' | 'rss' | 'browser';
  base_url: string;
  schedule: string;
  status: SourceStatus;
  next_run_at: string | null;
  last_success_at: string | null;
  last_run: { status: RunStatus; found: number; new: number } | null;
}

export interface SourcesTableProps {
  sources: SourceRow[];
  loading?: boolean;
  /** The source whose status is being changed: its button shows a spinner. */
  pendingId?: number;
  onToggleStatus: (source: SourceRow) => void;
}

export const SOURCE_TYPE_LABEL: Record<SourceRow['type'], string> = {
  website: 'Website',
  rss: 'RSS',
  browser: 'Browser',
  api_json: 'JSON API',
};

const LOADING_ROWS = 5;
const COLUMNS = ['Source', 'Type', 'Schedule', 'Status', 'Last run', 'Last success', 'Next run'];

function DateCell({ value, empty }: { value: string | null; empty: string }) {
  if (!value) return <span className="text-ink-muted">{empty}</span>;
  return (
    <time dateTime={value} className="whitespace-nowrap">
      {formatDateIST(value)}
    </time>
  );
}

/** Portal sources with their health on /admin/sources (design-system.md, SourcesTable). */
export function SourcesTable({
  sources,
  loading = false,
  pendingId,
  onToggleStatus,
}: SourcesTableProps) {
  return (
    <div className={TABLE_CARD}>
      <table className="w-full border-collapse" aria-busy={loading || undefined}>
        <caption className="sr-only">Portal sources</caption>
        <thead>
          <tr>
            {COLUMNS.map((column) => (
              <th key={column} scope="col" className={TH}>
                {column}
              </th>
            ))}
            <th scope="col" className={TH}>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {loading
            ? Array.from({ length: LOADING_ROWS }, (_, row) => (
                <tr key={row} className={TR}>
                  {[...COLUMNS, 'action'].map((column) => (
                    <td key={column} className={TD}>
                      <Skeleton />
                    </td>
                  ))}
                </tr>
              ))
            : sources.map((source) => {
                const paused = source.status === 'paused';
                return (
                  <tr key={source.id} className={TR}>
                    <td className={TD}>
                      <div className="flex flex-col gap-1">
                        <Link href={`/admin/sources/${source.id}/runs`}>{source.name}</Link>
                        <span className="whitespace-nowrap text-ink-muted">{source.base_url}</span>
                      </div>
                    </td>
                    <td className={cn(TD, 'whitespace-nowrap')}>
                      {SOURCE_TYPE_LABEL[source.type]}
                    </td>
                    <td className={TD}>
                      <code className="whitespace-nowrap font-mono text-mono">
                        {source.schedule}
                      </code>{' '}
                      <span className="text-caption text-ink-muted">UTC</span>
                    </td>
                    <td className={TD}>
                      <StatusBadge kind="source" status={source.status} />
                    </td>
                    <td className={TD}>
                      <div className="flex flex-col items-start gap-1">
                        <StatusBadge kind="run" status={source.last_run?.status ?? null} />
                        {source.last_run && (
                          <span className="nv-num whitespace-nowrap text-ink-muted">
                            {source.last_run.found} found, {source.last_run.new} new
                          </span>
                        )}
                      </div>
                    </td>
                    <td className={TD}>
                      <DateCell value={source.last_success_at} empty="Never" />
                    </td>
                    <td className={TD}>
                      <DateCell value={source.next_run_at} empty={paused ? 'Paused' : 'Not set'} />
                    </td>
                    <td className={TD}>
                      <Button
                        variant="secondary"
                        size="sm"
                        loading={pendingId === source.id}
                        loadingLabel={paused ? 'Resuming…' : 'Pausing…'}
                        aria-label={`${paused ? 'Resume' : 'Pause'} ${source.name}`}
                        onClick={() => onToggleStatus(source)}
                      >
                        {paused ? 'Resume' : 'Pause'}
                      </Button>
                    </td>
                  </tr>
                );
              })}
        </tbody>
      </table>
    </div>
  );
}
