import { api } from '@/lib/api-client';

import type { Tender } from '../types';

/** One function per Tenders endpoint (nivida-backend/docs/api-contracts.md). */
export const tendersService = {
  getTender: (id: number, signal?: AbortSignal) => api<Tender>(`/tenders/${id}`, { signal }),
};
