import type { Metadata } from 'next';
import type { ReactNode } from 'react';

/** Pages opened from an alert email. Their address holds a signed token: keep it private. */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

export default function EmailLinksLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center p-6 md:p-8">{children}</main>
  );
}
