'use client';

import { useParams } from 'next/navigation';

import { Button } from '@/components/atoms/Button';
import { Link } from '@/components/atoms/Link';
import { Skeleton } from '@/components/atoms/Skeleton';
import { PublicCard } from '@/components/molecules/PublicCard';
import { UnsubscribeCard } from '@/components/molecules/UnsubscribeCard';
import { useUnsubscribe, useUnsubscribeInfo } from '@/features/email-links';
import { ApiError, CLIENT_ERROR } from '@/lib/api-client';

const errorMessage = (error: unknown) =>
  error instanceof ApiError ? error.message : CLIENT_ERROR.INTERNAL_ERROR.message;

/** Unsubscribe page of an alert email (frontend-lld.md, section 4). Works without login. */
export default function UnsubscribePage() {
  const { token } = useParams<{ token: string }>();
  const info = useUnsubscribeInfo(token);
  const unsubscribe = useUnsubscribe(token);

  if (unsubscribe.data) {
    return (
      <PublicCard title="Alerts stopped">
        <p role="status" className="text-body text-ink-muted">
          {unsubscribe.data.message}
        </p>
        <p className="text-body">
          <Link href="/settings">Open Settings</Link>
        </p>
      </PublicCard>
    );
  }
  if (info.data) {
    return (
      <UnsubscribeCard
        channel={info.data.channel}
        alreadyOff={info.data.already_unsubscribed}
        sending={unsubscribe.isPending ? unsubscribe.variables : undefined}
        error={unsubscribe.error ? errorMessage(unsubscribe.error) : undefined}
        onStop={(scope) => unsubscribe.mutate(scope)}
      />
    );
  }
  if (info.error) {
    const invalid =
      info.error instanceof ApiError && info.error.code === 'UNSUBSCRIBE_LINK_INVALID';
    return (
      <PublicCard title={invalid ? 'This link does not work' : 'Could not load this page'}>
        <p role="alert" className="text-body text-ink-muted">
          {errorMessage(info.error)}
        </p>
        {invalid ? (
          <p className="text-body">
            <Link href="/settings">Open Settings</Link>
          </p>
        ) : (
          <Button variant="outline" onClick={() => void info.refetch()}>
            Try again
          </Button>
        )}
      </PublicCard>
    );
  }
  return (
    <PublicCard title="Stop tender alerts?">
      <div role="status" aria-busy="true" aria-label="Loading your channel" className="h-10">
        <Skeleton shape="block" />
      </div>
    </PublicCard>
  );
}
