import type { ReactNode } from 'react';

import { SignedInHeader } from '@/app/SignedInHeader';

/**
 * Signed-in area (frontend-lld.md, section 2): the Header and the session check. Like a page,
 * this route file is part of the organism level: it calls the hooks and passes props down.
 * middleware.ts has already sent signed-out users to /login; a 401 from /me does the same.
 */
export default function UserLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SignedInHeader />
      <main className="flex-1 p-6 md:p-8">{children}</main>
    </div>
  );
}
