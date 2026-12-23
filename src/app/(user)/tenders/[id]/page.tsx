'use client';

import { FileSearch, TriangleAlert } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useCallback, useState } from 'react';

import { Button } from '@/components/atoms/Button';
import { Link } from '@/components/atoms/Link';
import { Skeleton } from '@/components/atoms/Skeleton';
import { EmptyState } from '@/components/molecules/EmptyState';
import { FeedbackButtons } from '@/components/molecules/FeedbackButtons';
import { SaveButton } from '@/components/molecules/SaveButton';
import { TenderDetail } from '@/components/molecules/TenderDetail';
import { Toast } from '@/components/molecules/Toast';
import { feedbackThanks, useGiveFeedback, type FeedbackInput } from '@/features/feedback';
import { useSaveTender, type SaveTenderInput } from '@/features/recommendations';
import { isTenderId, useTender } from '@/features/tenders';
import { ApiError, CLIENT_ERROR } from '@/lib/api-client';

const NOT_FOUND = "This tender doesn't exist or was removed.";

interface Notice {
  tone: 'success' | 'danger';
  message: string;
  retry?: () => void;
}

const errorMessage = (error: unknown) =>
  error instanceof ApiError ? error.message : CLIENT_ERROR.INTERNAL_ERROR.message;

function Loading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading the tender"
      className="flex flex-col gap-4"
    >
      <Skeleton shape="heading" width="2/3" />
      <Skeleton width="1/3" />
      <div className="h-40">
        <Skeleton shape="block" />
      </div>
      <Skeleton />
      <Skeleton width="2/3" />
    </div>
  );
}

/** Tender detail (frontend-lld.md, section 4). */
export default function TenderPage() {
  const params = useParams<{ id: string }>();
  const tenderId = Number(params.id);
  const validId = isTenderId(tenderId);
  const tender = useTender(tenderId);
  const error = tender.error;
  const notFound = !validId || (error instanceof ApiError && error.status === 404);

  const [notice, setNotice] = useState<Notice>();
  const closeNotice = useCallback(() => setNotice(undefined), []);
  const saveTender = useSaveTender({
    onError: (failure, input) =>
      setNotice({ tone: 'danger', message: errorMessage(failure), retry: () => onSave(input) }),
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
    onError: (failure, input) =>
      setNotice({
        tone: 'danger',
        message: errorMessage(failure),
        retry: () => onFeedback(input),
      }),
  });
  const onFeedback = (input: FeedbackInput) => {
    closeNotice();
    giveFeedback(input);
  };

  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-6">
      {notFound ? (
        <EmptyState
          icon={FileSearch}
          title="Tender not found"
          action={<Link href="/dashboard">Back to dashboard</Link>}
        >
          {error instanceof ApiError ? error.message : NOT_FOUND}
        </EmptyState>
      ) : error ? (
        <EmptyState
          icon={TriangleAlert}
          title="Could not load the tender"
          error
          action={
            <Button variant="secondary" onClick={() => void tender.refetch()}>
              Try again
            </Button>
          }
        >
          {errorMessage(error)}
        </EmptyState>
      ) : tender.data ? (
        <>
          <TenderDetail tender={tender.data} />
          <div>
            <SaveButton
              title={tender.data.title}
              saved={tender.data.saved}
              onSave={(saved) => onSave({ tenderId, saved })}
            />
          </div>
          <section className="flex flex-col gap-3 border-t border-border pt-6">
            <h2 className="text-h2 text-ink">Is this tender relevant for you?</h2>
            <FeedbackButtons
              title={tender.data.title}
              value={answerFor(tenderId, tender.data.feedback)}
              onChange={(answer) => onFeedback({ tender_id: tenderId, ...answer })}
            />
          </section>
        </>
      ) : (
        <Loading />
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
