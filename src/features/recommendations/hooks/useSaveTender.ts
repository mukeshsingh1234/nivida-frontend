import {
  useMutation,
  useQueryClient,
  type InfiniteData,
  type QueryClient,
} from '@tanstack/react-query';

import { recommendationKeys } from '../keys';
import { recommendationsService } from '../services/recommendations.service';
import type { RecommendationsPage } from '../types';

export interface SaveTenderInput {
  tenderId: number;
  saved: boolean;
}

/** The page of one tender. Features do not import each other, so the key is repeated here. */
const tenderKey = (id: number) => ['tender', id] as const;

/** Marks one tender in every cached list, whatever its filters, and on its own page. */
function setSaved(queryClient: QueryClient, { tenderId, saved }: SaveTenderInput) {
  queryClient.setQueriesData<InfiniteData<RecommendationsPage>>(
    { queryKey: recommendationKeys.all },
    (data) =>
      data && {
        ...data,
        pages: data.pages.map((page) => ({
          ...page,
          items: page.items.map((item) =>
            item.tender_id === tenderId ? { ...item, saved } : item,
          ),
        })),
      },
  );
  queryClient.setQueryData<{ saved: boolean }>(
    tenderKey(tenderId),
    (tender) => tender && { ...tender, saved },
  );
}

/**
 * Saves a tender or takes it out of Saved. The card changes at once and goes back if the request
 * fails. Requests run one after another, so two quick taps reach the backend in order.
 */
export function useSaveTender({
  onError,
}: { onError?: (error: unknown, input: SaveTenderInput) => void } = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    scope: { id: 'save-tender' },
    mutationFn: ({ tenderId, saved }: SaveTenderInput) =>
      saved ? recommendationsService.save(tenderId) : recommendationsService.unsave(tenderId),
    onMutate: async (input) => {
      // A list request already on its way would bring the old value back.
      await Promise.all([
        queryClient.cancelQueries({ queryKey: recommendationKeys.all }),
        queryClient.cancelQueries({ queryKey: tenderKey(input.tenderId) }),
      ]);
      setSaved(queryClient, input);
    },
    // Only marked as stale: Saved is loaded again when it is opened, and a tender taken out
    // there stays on screen until then, so a wrong tap can be undone.
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: recommendationKeys.all, refetchType: 'none' }),
    onError: (error, input) => {
      setSaved(queryClient, { ...input, saved: !input.saved });
      onError?.(error, input);
    },
  });
}
