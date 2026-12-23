import type { Metadata } from 'next';

import { Link } from '@/components/atoms/Link';
import { ExampleMatch } from '@/components/molecules/ExampleMatch';
import { HowItWorks } from '@/components/molecules/HowItWorks';

export const metadata: Metadata = {
  title: 'Nivida: government tenders that fit your business',
  description:
    'Describe your business once. Nivida finds the government tenders that fit it and sends them on WhatsApp and email.',
};

const STEPS = [
  {
    title: 'Describe your business',
    text: 'Write what work you do, where, and up to what value. A few sentences are enough.',
  },
  {
    title: 'See the tenders that fit',
    text: 'Each one shows why it fits, its value, the days left to bid, and a short summary of the documents.',
  },
  {
    title: 'Get alerts',
    text: 'New matches come on WhatsApp or email. Mark a tender relevant or not, and the next ones fit better.',
  },
];

/** Landing page (frontend-lld.md, section 4). Static; middleware.ts sends signed-in users on. */
export default function LandingPage() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-content flex-col px-6 md:px-8">
      <header className="flex h-header items-center justify-between">
        <p className="text-wordmark text-primary-500">Nivida</p>
        <Link href="/login">Sign in</Link>
      </header>
      <main className="flex flex-1 flex-col gap-10 py-10">
        <div className="grid items-center gap-8 md:grid-cols-2">
          <div className="flex flex-col items-start gap-5">
            <h1 className="text-display text-ink">Government tenders that fit your business</h1>
            <p className="text-body text-ink-muted">
              Describe your business once. Nivida reads new tenders from government portals and
              shows the ones that match your work, area and value range.
            </p>
            <Link href="/login" variant="button">
              Start with your email
            </Link>
            <p className="text-body-sm text-ink-muted">
              No password. A 6-digit code comes to your email.
            </p>
          </div>
          <ExampleMatch />
        </div>
        <section aria-labelledby="how-title" className="flex flex-col gap-5">
          <h2 id="how-title" className="text-h2 text-ink">
            How it works
          </h2>
          <HowItWorks steps={STEPS} />
        </section>
      </main>
    </div>
  );
}
