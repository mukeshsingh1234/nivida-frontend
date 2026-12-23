import { skipToken, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { feedbackKeys } from '../keys';
import { feedbackService } from '../services/feedback.service';
import type { FeedbackAnswer, FeedbackInput, FeedbackReason } from '../types';

/** What the screen shows for a tender, and the last answer the backend accepted. */
interface AnswerEntry {
  shown?: FeedbackAnswer;
  accepted?: FeedbackAnswer;
  /** Counts the answers given, so a failed one knows whether a newer one is shown. */
  count: number;
}
/** The feedback of GET /recommendations and GET /tenders/{id}. */
interface KnownAnswer {
  relevant: boolean;
  reason: FeedbackReason | null;
}
type Answers = Record<number, AnswerEntry>;

const NO_ANSWERS: Answers = {};

/**
 * Sends Relevant or Not relevant. The answer shows at once and goes back to the last accepted one
 * if the request fails. Earlier answers come with the tender from the API. Requests run one after another, because the latest answer wins.
 */
export function useGiveFeedback({
  onSuccess,
  onError,
}: {
  onSuccess?: (input: FeedbackInput) => void;
  onError?: (error: unknown, input: FeedbackInput) => void;
} = {}) {
  const queryClient = useQueryClient();
  const { data: answers = NO_ANSWERS } = useQuery<Answers>({
    queryKey: feedbackKeys.answers,
    queryFn: skipToken,
    initialData: NO_ANSWERS,
  });
  const update = (tenderId: number, change: (entry: AnswerEntry) => AnswerEntry) =>
    queryClient.setQueryData<Answers>(feedbackKeys.answers, (all = NO_ANSWERS) => ({
      ...all,
      [tenderId]: change(all[tenderId] ?? { count: 0 }),
    }));

  const { mutate } = useMutation({
    scope: { id: 'feedback' },
    mutationFn: feedbackService.give,
    onMutate: (input) => {
      const count =
        (queryClient.getQueryData<Answers>(feedbackKeys.answers)?.[input.tender_id]?.count ?? 0) +
        1;
      update(input.tender_id, (entry) => ({ ...entry, shown: input, count }));
      return { count };
    },
    onSuccess: (_result, input) => {
      update(input.tender_id, (entry) => ({ ...entry, accepted: input }));
      // Only marked as stale: reloading now would take the card away before a reason is picked.
      void queryClient.invalidateQueries({
        queryKey: feedbackKeys.affected,
        refetchType: 'none',
      });
      void queryClient.invalidateQueries({
        queryKey: feedbackKeys.tender(input.tender_id),
        refetchType: 'none',
      });
      onSuccess?.(input);
    },
    onError: (error, input, given) => {
      // A newer answer may be on its way: leave that one on screen.
      update(input.tender_id, (entry) =>
        entry.count === given?.count ? { ...entry, shown: entry.accepted } : entry,
      );
      onError?.(error, input);
    },
  });

  return {
    /** `known` is the answer the API sent with the tender; one given since then wins. */
    answerFor: (tenderId: number, known?: KnownAnswer | null): FeedbackAnswer | undefined =>
      answers[tenderId]?.shown ??
      (known ? { relevant: known.relevant, reason: known.reason ?? undefined } : undefined),
    giveFeedback: (input: FeedbackInput) => mutate(input),
  };
}
