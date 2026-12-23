'use client';

import { Bookmark, TriangleAlert } from 'lucide-react';
import { useCallback, useState } from 'react';

import { Button } from '@/components/atoms/Button';
import { Link } from '@/components/atoms/Link';
import { Skeleton } from '@/components/atoms/Skeleton';
import { EmptyState } from '@/components/molecules/EmptyState';
import { TenderCard } from '@/components/molecules/TenderCard';
import { Toast } from '@/components/molecules/Toast';
import { feedbackThanks, useGiveFeedback, type FeedbackInput } from '@/features/feedback';
import {
  useRecommendations,
  useSaveTender,
  type SaveTenderInput,
} from '@/features/recommendations';
import { ApiError, CLIENT_ERROR } from '@/lib/api-client';

const errorMessage = (error: unknown) =>
  error instanceof ApiError ? error.message : CLIENT_ERROR.INTERNAL_ERROR.message;

interface Notice {
  tone: 'success' | 'danger';
  message: string;
  retry?: () => void;
}

/** Saved tenders, the one that closes first on top (frontend-lld.md, section 4). */
export default function SavedPage() {
  const list = useRecommendations({ saved: true });
  const [notice, setNotice] = useState<Notice>();
  const closeNotice = useCallback(() => setNotice(undefined), []);
  const saveTender = useSaveTender({
    onError: (error, input) =>
      setNotice({ tone: 'danger', message: errorMessage(error), retry: () => onSave(input) }),
  });
  const onSave = (input: SaveTenderInput) => {
    closeNotice();
    saveTender.mutate(input);
  };
  const { answerFor, giveFeedback } = useGiveFeedback({
    onSuccess: (input) => {
      const message = feedbackThanks(input);
      if (message) setNotice({ tone: 'success', message });
    },
    onError: (error, input) =>
      setNotice({ tone: 'danger', message: errorMessage(error), retry: () => onFeedback(input) }),
  });
  const onFeedback = (input: FeedbackInput) => {
    closeNotice();
    giveFeedback(input);
  };

  // A tender can move between pages while the list is refreshed: show it once.
  const tenders = [
    ...new Map(
      (list.data?.pages ?? []).flatMap((page) => page.items).map((item) => [item.tender_id, item]),
    ).values(),
  ];

  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-6">
      <h1 className="text-h1 text-ink">Saved tenders</h1>
      {list.isPending ? (
        <div role="status" aria-busy="true" aria-label="Loading saved tenders" className="h-40">
          <Skeleton shape="block" />
        </div>
      ) : !list.data ? (
        <EmptyState
          icon={TriangleAlert}
          title="Could not load your saved tenders"
          error
          action={
            <Button variant="secondary" onClick={() => void list.refetch()}>
              Try again
            </Button>
          }
        >
          {errorMessage(list.error)}
        </EmptyState>
      ) : tenders.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No saved tenders"
          action={<Link href="/dashboard">See your tenders</Link>}
        >
          Tap Save tender on a tender to keep it here.
        </EmptyState>
      ) : (
        <>
          <ul aria-label="Saved tenders" className="flex flex-col gap-4">
            {tenders.map((tender) => (
              <li key={tender.tender_id}>
                <TenderCard
                  tender={tender}
                  onSave={(saved) => onSave({ tenderId: tender.tender_id, saved })}
                  feedback={answerFor(tender.tender_id, tender.feedback)}
                  onFeedback={(answer) => onFeedback({ tender_id: tender.tender_id, ...answer })}
                />
              </li>
            ))}
          </ul>
          {list.hasNextPage ? (
            <div className="flex flex-col items-center gap-2">
              {list.isFetchNextPageError ? (
                <p role="alert" className="text-body-sm text-danger">
                  {errorMessage(list.error)}
                </p>
              ) : null}
              <Button
                variant="secondary"
                loading={list.isFetchingNextPage}
                loadingLabel="Loading…"
                onClick={() => void list.fetchNextPage()}
              >
                Load more tenders
              </Button>
            </div>
          ) : null}
        </>
      )}
      {notice ? (
        <Toast
          tone={notice.tone}
          message={notice.message}
          action={notice.retry && { label: 'Retry', onClick: notice.retry }}
          onDismiss={closeNotice}
        />
      ) : null}
    </div>
  );
}
