'use client';

import { useParams } from 'next/navigation';

import { Button } from '@/components/atoms/Button';
import { Link } from '@/components/atoms/Link';
import { PublicCard } from '@/components/molecules/PublicCard';
import { FormError } from '@/components/molecules/shared/form';
import { useConfirmFeedbackLink } from '@/features/email-links';
import { ApiError, CLIENT_ERROR } from '@/lib/api-client';

/**
 * One-tap feedback from an alert (frontend-lld.md, section 4). The answer is sent on a tap, not on
 * load: mail scanners open every link in an email and would answer for the user.
 */
export default function FeedbackLinkPage() {
  const { token } = useParams<{ token: string }>();
  const confirm = useConfirmFeedbackLink(token);
  const { error, data } = confirm;

  if (data) {
    return (
      <PublicCard title="Answer saved">
        <p role="status" className="text-body text-ink-muted">
          {data.message}
        </p>
        <p className="text-body">
          <Link href={`/tenders/${data.tender_id}`}>Open the tender</Link>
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
  return (
    <PublicCard title="Save your answer?">
      <p className="text-body text-ink-muted">
        The answer you tapped in the alert helps Nivida choose your next tenders.
      </p>
      <FormError>
        {error
          ? error instanceof ApiError
            ? error.message
            : CLIENT_ERROR.INTERNAL_ERROR.message
          : undefined}
      </FormError>
      <Button
        fullWidth
        loading={confirm.isPending}
        loadingLabel="Saving…"
        onClick={() => confirm.mutate()}
      >
        Save my answer
      </Button>
    </PublicCard>
  );
}
