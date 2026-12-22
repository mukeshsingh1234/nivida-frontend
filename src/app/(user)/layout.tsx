'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

import { Header } from '@/components/molecules/Header';
import { useSession } from '@/features/auth';

/**
 * Signed-in area (frontend-lld.md, section 2): the Header and the session check. Like a page,
 * this route file is part of the organism level: it calls the hooks and passes props down.
 * middleware.ts has already sent signed-out users to /login; a 401 from /me does the same.
 */
export default function UserLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { data: me } = useSession();

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        currentPath={pathname}
        userName={me ? (me.name ?? me.email) : undefined}
        isAdmin={me?.role === 'admin'}
      />
      <main className="flex-1 p-6 md:p-8">{children}</main>
    </div>
  );
}
