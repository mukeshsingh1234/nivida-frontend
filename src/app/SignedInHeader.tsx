'use client';

import { usePathname } from 'next/navigation';
import { useCallback, useState } from 'react';

import { Header } from '@/components/molecules/Header';
import { Toast } from '@/components/molecules/Toast';
import { useSession, useSignOut } from '@/features/auth';
import { ApiError, CLIENT_ERROR } from '@/lib/api-client';

/**
 * The Header with the session and Sign out, shared by the user and the admin layout. Like them it
 * is part of the organism level: it calls the hooks and passes props down.
 */
export function SignedInHeader() {
  const pathname = usePathname();
  const { data: me } = useSession();
  const [error, setError] = useState<string>();
  const closeError = useCallback(() => setError(undefined), []);
  const signOut = useSignOut({
    onError: (failure) =>
      setError(failure instanceof ApiError ? failure.message : CLIENT_ERROR.INTERNAL_ERROR.message),
  });

  return (
    <>
      <Header
        currentPath={pathname}
        userName={me ? (me.name ?? me.email) : undefined}
        isAdmin={me?.role === 'admin'}
        onSignOut={() => {
          closeError();
          signOut.mutate();
        }}
        // Stays busy until /login has loaded.
        signingOut={signOut.isPending || signOut.isSuccess}
      />
      {error ? <Toast tone="danger" message={error} onDismiss={closeError} /> : null}
    </>
  );
}
