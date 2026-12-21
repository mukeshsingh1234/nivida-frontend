import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { QueryProvider } from '@/lib/QueryProvider';
import '@/styles/globals.css';

import { plexDevanagari, plexMono, plexSans } from './fonts';

export const metadata: Metadata = {
  title: 'Nivida',
  description: 'Government tenders that fit your business.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en-IN"
      className={`${plexSans.variable} ${plexDevanagari.variable} ${plexMono.variable}`}
    >
      <body>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
