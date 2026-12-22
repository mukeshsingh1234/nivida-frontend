import { useQuery } from '@tanstack/react-query';

import { authKeys } from '../keys';
import { authService } from '../services/auth.service';

/** The signed-in user from GET /me. A 401 sends the user to /login (lib/api-client.ts). */
export function useSession() {
  return useQuery({ queryKey: authKeys.me, queryFn: ({ signal }) => authService.me(signal) });
}
