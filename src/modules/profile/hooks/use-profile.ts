'use client';

import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query';
import { useAuthStore, type CurrentUser } from '@/store';
import { profileApi } from '../api/profile.api';

export function useProfile(initialUser?: CurrentUser) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const storedUser = useAuthStore((state) => state.user);

  const query = useQuery({
    queryKey: queryKeys.auth.me(),
    queryFn: () => profileApi.getProfile(),
    enabled: isAuthenticated || Boolean(initialUser),
    initialData: initialUser,
    staleTime: 60_000,
    retry: false,
  });

  return {
    ...query,
    user: query.data ?? storedUser ?? initialUser ?? null,
  };
}
