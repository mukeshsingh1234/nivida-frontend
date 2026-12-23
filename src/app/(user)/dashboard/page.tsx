'use client';

import { SearchX, TriangleAlert } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';

import { Button } from '@/components/atoms/Button';
import { Link } from '@/components/atoms/Link';
import { Skeleton } from '@/components/atoms/Skeleton';
import { EmptyState } from '@/components/molecules/EmptyState';
import {
  FilterBar,
  type FilterBarProps,
  type FilterBarValues,
} from '@/components/molecules/FilterBar';
import { TenderCard } from '@/components/molecules/TenderCard';
import { Toast } from '@/components/molecules/Toast';
import { feedbackThanks, useGiveFeedback, type FeedbackInput } from '@/features/feedback';
import { AMOUNT_MESSAGE, parseAmount, RANGE_MESSAGE } from '@/features/onboarding';
import {
  filtersFromParams,
  filtersToQuery,
  useRecommendations,
  useSaveTender,
  type SaveTenderInput,
} from '@/features/recommendations';
import { ApiError, CLIENT_ERROR } from '@/lib/api-client';

const errorMessage = (error: unknown) =>
  error instanceof ApiError ? error.message : CLIENT_ERROR.INTERNAL_ERROR.message;

interface Notice {
  tone: 'success' | 'danger';
  message: string;
  retry?: () => void;
}

function Loading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading tenders"
      className="flex flex-col gap-4"
    >
      {[0, 1, 2].map((card) => (
        <div key={card} className="h-40">
          <Skeleton shape="block" />
        </div>
      ))}
    </div>
  );
}

/** Ranked tenders with filters kept in the URL (frontend-lld.md, section 4). */
function DashboardScreen() {
  const router = useRouter();
  const filters = filtersFromParams(new URLSearchParams(useSearchParams()));
  const query = filtersToQuery(filters);
  const [errors, setErrors] = useState<FilterBarProps['errors']>({});
  const feed = useRecommendations(filters);
  const [notice, setNotice] = useState<Notice>();
  const closeNotice = useCallback(() => setNotice(undefined), []);
  const saveTender = useSaveTender({
    onError: (error, input) =>
      setNotice({ tone: 'danger', message: errorMessage(error), retry: () => onSave(input) }),
  });
  const onSave = (input: SaveTenderInput) => {
    closeNotice();
    saveTender.mutate(input);
  };
  const { answerFor, giveFeedback } = useGiveFeedback({
    onSuccess: (input) => {
      const message = feedbackThanks(input);
      if (message) setNotice({ tone: 'success', message });
    },
    onError: (error, input) =>
      setNotice({ tone: 'danger', message: errorMessage(error), retry: () => onFeedback(input) }),
  });
  const onFeedback = (input: FeedbackInput) => {
    closeNotice();
    giveFeedback(input);
  };
  const { hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage } = feed;

  // Loads the next page when the end of the list comes near; the button does the same.
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const end = endRef.current;
    // After an error only the button retries, so a broken page is not asked for in a loop.
    if (!end || !hasNextPage || isFetchingNextPage || isFetchNextPageError) return;
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) void fetchNextPage();
      },
      { rootMargin: '200px' },
    );
    observer.observe(end);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage]);

  const show = (next: string) =>
    router.replace(next ? `/dashboard?${next}` : '/dashboard', { scroll: false });

  const onApply = (values: FilterBarValues) => {
    const min = parseAmount(values.min_value);
    const max = parseAmount(values.max_value);
    const found: FilterBarProps['errors'] = {};
    if (Number.isNaN(min)) found.min_value = AMOUNT_MESSAGE;
    if (Number.isNaN(max)) found.max_value = AMOUNT_MESSAGE;
    if (min !== undefined && max !== undefined && min > max) found.min_value = RANGE_MESSAGE;
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    show(
      filtersToQuery({
        state: values.state || undefined,
        min_value: min,
        max_value: max,
        closing_within_days: parseAmount(values.closing_within_days),
      }),
    );
  };

  const onClear = () => {
    setErrors({});
    show('');
  };

  // A tender can move between pages while the feed is refreshed: show it once.
  const seen = new Set<number>();
  const tenders = (feed.data?.pages.flatMap((page) => page.items) ?? []).filter(
    ({ tender_id }) => !seen.has(tender_id) && seen.add(tender_id),
  );

  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-6">
      <h1 className="text-h1 text-ink">Tenders for you</h1>
      <FilterBar
        key={query}
        values={{
          state: filters.state ?? '',
          min_value: filters.min_value?.toString() ?? '',
          max_value: filters.max_value?.toString() ?? '',
          closing_within_days: filters.closing_within_days?.toString() ?? '',
        }}
        errors={errors}
        onApply={onApply}
        onClear={onClear}
      />
      {feed.isPending ? (
        <Loading />
      ) : !feed.data ? (
        <EmptyState
          icon={TriangleAlert}
          title="Could not load your tenders"
          error
          action={
            <Button variant="secondary" onClick={() => void feed.refetch()}>
              Try again
            </Button>
          }
        >
          {errorMessage(feed.error)}
        </EmptyState>
      ) : tenders.length === 0 ? (
        query ? (
          <EmptyState
            icon={SearchX}
            title="No tenders match these filters"
            action={
              <Button variant="secondary" onClick={onClear}>
                Show all tenders
              </Button>
            }
          >
            Try a wider value range or another state.
          </EmptyState>
        ) : (
          <EmptyState
            icon={SearchX}
            title="No matching tenders yet"
            action={<Link href="/onboarding">Describe your business</Link>}
          >
            New tenders are checked against your business as they are published. A clearer
            description finds more of them.
          </EmptyState>
        )
      ) : (
        <>
          <ul aria-label="Recommended tenders" className="flex flex-col gap-4">
            {tenders.map((tender) => (
              <li key={tender.tender_id}>
                <TenderCard
                  tender={tender}
                  onSave={(saved) => onSave({ tenderId: tender.tender_id, saved })}
                  feedback={answerFor(tender.tender_id, tender.feedback)}
                  onFeedback={(answer) => onFeedback({ tender_id: tender.tender_id, ...answer })}
                />
              </li>
            ))}
          </ul>
          {hasNextPage ? (
            <div ref={endRef} className="flex flex-col items-center gap-2">
              {isFetchNextPageError ? (
                <p role="alert" className="text-body-sm text-danger">
                  {errorMessage(feed.error)}
                </p>
              ) : null}
              <Button
                variant="secondary"
                loading={isFetchingNextPage}
                loadingLabel="Loading…"
                onClick={() => void fetchNextPage()}
              >
                Load more tenders
              </Button>
            </div>
          ) : null}
        </>
      )}
      {notice ? (
        <Toast
          tone={notice.tone}
          message={notice.message}
          action={notice.retry && { label: 'Retry', onClick: notice.retry }}
          onDismiss={closeNotice}
        />
      ) : null}
    </div>
  );
}

export default function DashboardPage() {
  return (
    // useSearchParams needs a Suspense boundary in a statically built page.
    <Suspense fallback={<Loading />}>
      <DashboardScreen />
    </Suspense>
  );
}
