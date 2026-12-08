import { QueryClient } from '@tanstack/react-query';
import { isClientActionError } from '@/lib/server-api/action-result';

/**
 * Application-wide TanStack Query configuration.
 *
 * There is exactly ONE QueryClient, created in `src/providers/AppProviders.tsx`
 * by calling this factory.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
        retry: (failureCount, error) => {
          if (isClientActionError(error)) {
            if (error.isUnconfigured || error.kind === 'aborted') return false;
            if (error.isRateLimited) return false;
            if (error.status >= 400 && error.status < 500) {
              return false;
            }
          }
          return failureCount < 2;
        },
      },
      mutations: {
        retry: false,
      },
    },
  });
}
