'use client';

import { FileSearch, TriangleAlert } from 'lucide-react';
import { useParams } from 'next/navigation';

import { Button } from '@/components/atoms/Button';
import { Link } from '@/components/atoms/Link';
import { Skeleton } from '@/components/atoms/Skeleton';
import { EmptyState } from '@/components/molecules/EmptyState';
import { TenderDetail } from '@/components/molecules/TenderDetail';
import { isTenderId, useTender } from '@/features/tenders';
import { ApiError, CLIENT_ERROR } from '@/lib/api-client';

const NOT_FOUND = "This tender doesn't exist or was removed.";

function Loading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading the tender"
      className="flex flex-col gap-4"
    >
      <Skeleton shape="heading" width="2/3" />
      <Skeleton width="1/3" />
      <div className="h-40">
        <Skeleton shape="block" />
      </div>
      <Skeleton />
      <Skeleton width="2/3" />
    </div>
  );
}

/** Tender detail (frontend-lld.md, section 4). Save and feedback come in Phases 4 and 5. */
export default function TenderPage() {
  const params = useParams<{ id: string }>();
  const tenderId = Number(params.id);
  const validId = isTenderId(tenderId);
  const tender = useTender(tenderId);
  const error = tender.error;
  const notFound = !validId || (error instanceof ApiError && error.status === 404);

  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-6">
      {notFound ? (
        <EmptyState
          icon={FileSearch}
          title="Tender not found"
          action={<Link href="/dashboard">Back to dashboard</Link>}
        >
          {error instanceof ApiError ? error.message : NOT_FOUND}
        </EmptyState>
      ) : error ? (
        <EmptyState
          icon={TriangleAlert}
          title="Could not load the tender"
          error
          action={
            <Button variant="secondary" onClick={() => void tender.refetch()}>
              Try again
            </Button>
          }
        >
          {error instanceof ApiError ? error.message : CLIENT_ERROR.INTERNAL_ERROR.message}
        </EmptyState>
      ) : tender.data ? (
        <TenderDetail tender={tender.data} />
      ) : (
        <Loading />
      )}
    </div>
  );
}
