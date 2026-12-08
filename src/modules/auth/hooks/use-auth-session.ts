'use client';

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { queryKeys } from '@/lib/query';
import { isClientActionError } from '@/lib/server-api/action-result';
import { useAuthStore } from '@/store';
import { authApi } from '../api/auth.api';
import type { CurrentUser } from '../types/identity.types';

export function useAuthSession() {
  const { data: session, status } = useSession();
  const storedUser = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const clearSession = useAuthStore((state) => state.clearSession);

  const isSessionAuthenticated = status === 'authenticated' && !session?.error;

  const query = useQuery({
    queryKey: queryKeys.auth.me(),
    queryFn: () => authApi.getMe(),
    enabled: isSessionAuthenticated,
    staleTime: 60_000,
    retry: false,
  });

  React.useEffect(() => {
    if (query.data) {
      setUser(query.data);
    } else if (session?.user && isSessionAuthenticated && !storedUser) {
      setUser(session.user as CurrentUser);
    }
  }, [query.data, session?.user, isSessionAuthenticated, storedUser, setUser]);

  React.useEffect(() => {
    if (
      session?.error ||
      (query.error && isClientActionError(query.error) && query.error.isUnauthorized)
    ) {
      clearSession();
    }
  }, [session?.error, query.error, clearSession]);

  return {
    user: query.data ?? storedUser ?? ((session?.user as CurrentUser | undefined) ?? null),
    isAuthenticated:
      isSessionAuthenticated &&
      !(query.error && isClientActionError(query.error) && query.error.isUnauthorized),
    isResolvingSession: status === 'loading' || (isSessionAuthenticated && !storedUser && query.isPending),
    isRefreshingSession: query.isFetching,
    sessionError: query.error ?? null,
    refetchSession: query.refetch,
  };
}
