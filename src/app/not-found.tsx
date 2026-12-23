import type { Metadata } from 'next';

import { Link } from '@/components/atoms/Link';
import { PublicCard } from '@/components/molecules/PublicCard';

export const metadata: Metadata = { title: 'Page not found | Nivida' };

/** Any address that has no page. "/" is right for everyone: middleware.ts sends signed-in users on. */
export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <PublicCard title="Page not found">
        <p className="text-body text-ink-muted">
          The link may be old, or the address may have a typing mistake.
        </p>
        <p>
          <Link href="/">Go to the home page</Link>
        </p>
      </PublicCard>
    </main>
  );
}
