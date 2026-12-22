'use client';

import { History, TriangleAlert } from 'lucide-react';
import { useParams } from 'next/navigation';

import { Button } from '@/components/atoms/Button';
import { Link } from '@/components/atoms/Link';
import { EmptyState } from '@/components/molecules/EmptyState';
import { RunsTable } from '@/components/molecules/RunsTable';
import { useSourceRuns, useSources } from '@/features/admin';
import { ApiError, CLIENT_ERROR } from '@/lib/api-client';

/** Collection runs of one source with bot-detection status and errors (frontend-lld.md, section 4). */
export default function SourceRunsPage() {
  const params = useParams<{ id: string }>();
  const sourceId = Number(params.id);
  const validId = Number.isSafeInteger(sourceId) && sourceId > 0;

  const sources = useSources();
  const runs = useSourceRuns(sourceId);

  const source = sources.data?.items.find((item) => item.id === sourceId);
  const items = runs.data?.pages.flatMap((page) => page.items) ?? [];
  const error = runs.error;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Link href="/admin/sources">All sources</Link>
        <h1 className="text-h1 text-ink">
          {source ? `Runs of ${source.name}` : 'Collection runs'}
        </h1>
      </div>

      {!validId || (error instanceof ApiError && error.status === 404) ? (
        <EmptyState icon={TriangleAlert} title="Source not found" error>
          {error instanceof ApiError
            ? error.message
            : "We couldn't find what you were looking for."}
        </EmptyState>
      ) : error ? (
        <EmptyState
          icon={TriangleAlert}
          title="Could not load the runs"
          error
          action={
            <Button variant="secondary" onClick={() => void runs.refetch()}>
              Try again
            </Button>
          }
        >
          {error instanceof ApiError ? error.message : CLIENT_ERROR.INTERNAL_ERROR.message}
        </EmptyState>
      ) : !runs.isPending && items.length === 0 ? (
        <EmptyState icon={History} title="No runs yet">
          This source has not run yet. Its runs show here after its next scheduled time.
        </EmptyState>
      ) : (
        <RunsTable
          runs={items}
          loading={runs.isPending}
          hasMore={runs.hasNextPage}
          loadingMore={runs.isFetchingNextPage}
          onLoadMore={() => void runs.fetchNextPage()}
        />
      )}
    </div>
  );
}
