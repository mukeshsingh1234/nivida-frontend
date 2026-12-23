'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

import { AdminNav } from '@/components/molecules/AdminNav';
import { Header } from '@/components/molecules/Header';
import { useSession } from '@/features/auth';

/**
 * Admin area (frontend-lld.md, section 2): the Header and the session check, like the
 * signed-in layout, with the wider content column for tables (size-content-wide).
 * middleware.ts has already sent non-admins to /dashboard; the backend answers them 403.
 */
export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { data: me } = useSession();

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        currentPath={pathname}
        userName={me ? (me.name ?? me.email) : undefined}
        isAdmin={me?.role === 'admin'}
      />
      <main className="mx-auto flex w-full max-w-content-wide flex-1 flex-col gap-6 p-6 md:p-8">
        <AdminNav currentPath={pathname} />
        {children}
      </main>
    </div>
  );
}
