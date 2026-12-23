import { useQuery } from '@tanstack/react-query';

import { tenderKeys } from '../keys';
import { tendersService } from '../services/tenders.service';

/** True for an id the API can have: a positive whole number. */
export function isTenderId(id: number): boolean {
  return Number.isSafeInteger(id) && id > 0;
}

/** One tender with its AI fields, documents and amendments (GET /tenders/{id}). */
export function useTender(id: number) {
  return useQuery({
    queryKey: tenderKeys.detail(id),
    queryFn: ({ signal }) => tendersService.getTender(id, signal),
    enabled: isTenderId(id),
  });
}
