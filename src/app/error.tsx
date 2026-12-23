'use client';

import { Button } from '@/components/atoms/Button';
import { Link } from '@/components/atoms/Link';
import { PublicCard } from '@/components/molecules/PublicCard';

/** A page that broke while rendering. Failed requests are handled on the page itself. */
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <PublicCard title="This page could not be shown">
        <p role="alert" className="text-body text-ink-muted">
          Something went wrong in the app. Try again, or open the home page.
        </p>
        <Button onClick={reset} fullWidth>
          Try again
        </Button>
        <p className="text-center">
          <Link href="/">Go to the home page</Link>
        </p>
      </PublicCard>
    </main>
  );
}
