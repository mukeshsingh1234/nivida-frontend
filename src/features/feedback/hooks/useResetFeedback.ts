import { useMutation, useQueryClient } from '@tanstack/react-query';

import { feedbackKeys } from '../keys';
import { feedbackService } from '../services/feedback.service';

/** Clears all of the user's feedback: matching goes back to the business profile only. */
export function useResetFeedback() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: feedbackService.reset,
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: feedbackKeys.answers });
      queryClient.removeQueries({ queryKey: feedbackKeys.tender() });
      return queryClient.invalidateQueries({ queryKey: feedbackKeys.affected });
    },
  });
}
