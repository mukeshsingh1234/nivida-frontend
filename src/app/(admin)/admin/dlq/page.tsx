'use client';

import { CircleCheck, TriangleAlert } from 'lucide-react';
import { useCallback, useState } from 'react';

import { Button } from '@/components/atoms/Button';
import { ConfirmAction } from '@/components/molecules/ConfirmAction';
import { EmptyState } from '@/components/molecules/EmptyState';
import { FailedJobsTable } from '@/components/molecules/FailedJobsTable';
import { Toast } from '@/components/molecules/Toast';
import { useFailedJobs, useReplayJobs } from '@/features/admin';
import { ApiError, CLIENT_ERROR } from '@/lib/api-client';

const errorMessage = (error: unknown) =>
  error instanceof ApiError ? error.message : CLIENT_ERROR.INTERNAL_ERROR.message;

/** Failed events and alerts; replay one or all (frontend-lld.md, section 4). */
export default function FailedJobsPage() {
  const failed = useFailedJobs();
  const replay = useReplayJobs();
  const [confirmAll, setConfirmAll] = useState(false);
  const [notice, setNotice] = useState<{ tone: 'success' | 'danger'; message: string }>();
  const closeNotice = useCallback(() => setNotice(undefined), []);

  const jobs = failed.data?.items ?? [];
  const onReplay = (ids: number[]) => {
    if (replay.isPending) return;
    closeNotice();
    replay.mutate(ids, {
      onSuccess: () =>
        setNotice({
          tone: 'success',
          message: ids.length === 1 ? 'Job is back in the queue.' : 'Jobs are back in the queue.',
        }),
      onError: (error) => setNotice({ tone: 'danger', message: errorMessage(error) }),
      onSettled: () => setConfirmAll(false),
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-h1 text-ink">Failed jobs</h1>
        <p className="text-body text-ink-muted">
          Jobs that failed every try. Fix the cause first, then replay them.
        </p>
      </div>
      {failed.isError && !failed.data ? (
        <EmptyState
          icon={TriangleAlert}
          title="Could not load the failed jobs"
          error
          action={
            <Button variant="secondary" onClick={() => void failed.refetch()}>
              Try again
            </Button>
          }
        >
          {errorMessage(failed.error)}
        </EmptyState>
      ) : failed.data && jobs.length === 0 ? (
        <EmptyState icon={CircleCheck} title="No failed jobs">
          Every job went through. Failed ones show here.
        </EmptyState>
      ) : (
        <>
          {jobs.length > 1 ? (
            <ConfirmAction
              label={`Replay all ${jobs.length}`}
              question={`Put all ${jobs.length} jobs back in the queue? Alerts among them are sent to users again.`}
              confirmLabel="Replay all jobs"
              open={confirmAll}
              onOpenChange={setConfirmAll}
              onConfirm={() => onReplay(jobs.map(({ id }) => id))}
              busy={replay.isPending && confirmAll}
              busyLabel="Replaying…"
            />
          ) : null}
          <FailedJobsTable
            jobs={jobs}
            loading={failed.isPending}
            replayingIds={replay.isPending ? replay.variables : undefined}
            onReplay={({ id }) => onReplay([id])}
          />
        </>
      )}
      {notice ? (
        <Toast tone={notice.tone} message={notice.message} onDismiss={closeNotice} />
      ) : null}
    </div>
  );
}
