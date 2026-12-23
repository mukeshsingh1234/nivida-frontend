'use client';

import { useParams } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/atoms/Button';
import { Link } from '@/components/atoms/Link';
import { Skeleton } from '@/components/atoms/Skeleton';
import { PublicCard } from '@/components/molecules/PublicCard';
import { ReasonChips, type NotRelevantReason } from '@/components/molecules/ReasonChips';
import { FormError } from '@/components/molecules/shared/form';
import { useConfirmFeedbackLink, useFeedbackLinkInfo } from '@/features/email-links';
import { ApiError, CLIENT_ERROR } from '@/lib/api-client';

const errorMessage = (error: unknown) =>
  error instanceof ApiError ? error.message : CLIENT_ERROR.INTERNAL_ERROR.message;

/**
 * One-tap feedback from an alert (frontend-lld.md, section 4). The answer is sent on a tap, not on
 * load: mail scanners open every link in an email and would answer for the user.
 */
export default function FeedbackLinkPage() {
  const { token } = useParams<{ token: string }>();
  const info = useFeedbackLinkInfo(token);
  const confirm = useConfirmFeedbackLink(token);
  const [reason, setReason] = useState<NotRelevantReason>();
  const error = confirm.error ?? info.error;

  if (confirm.data) {
    return (
      <PublicCard title="Answer saved">
        <p role="status" className="text-body text-ink-muted">
          {confirm.data.message}
        </p>
        <p className="text-body">
          <Link href={`/tenders/${confirm.data.tender_id}`}>Open the tender</Link>
        </p>
      </PublicCard>
    );
  }
  if (error instanceof ApiError && error.code === 'FEEDBACK_LINK_INVALID') {
    return (
      <PublicCard title="This link no longer works">
        <p role="alert" className="text-body text-ink-muted">
          {error.message}
        </p>
        <p className="text-body">
          <Link href="/dashboard">Go to your tenders</Link>
        </p>
      </PublicCard>
    );
  }
  if (info.isPending) {
    return (
      <PublicCard title="Save your answer?">
        <div role="status" aria-busy="true" aria-label="Loading the tender">
          <Skeleton />
        </div>
      </PublicCard>
    );
  }
  if (!info.data) {
    return (
      <PublicCard title="Could not open this link">
        <FormError>{errorMessage(info.error)}</FormError>
        <Button fullWidth variant="secondary" onClick={() => void info.refetch()}>
          Try again
        </Button>
      </PublicCard>
    );
  }
  const { title, relevant } = info.data;
  return (
    <PublicCard title="Save your answer?">
      <p className="text-body text-ink">{title}</p>
      <p className="text-body text-ink-muted">
        Your answer: <strong className="text-ink">{relevant ? 'Relevant' : 'Not relevant'}</strong>
      </p>
      {relevant ? null : <ReasonChips value={reason} onChange={setReason} />}
      <FormError>{confirm.error ? errorMessage(confirm.error) : undefined}</FormError>
      <Button
        fullWidth
        loading={confirm.isPending}
        loadingLabel="Saving…"
        onClick={() => confirm.mutate(reason)}
      >
        Save my answer
      </Button>
    </PublicCard>
  );
}
