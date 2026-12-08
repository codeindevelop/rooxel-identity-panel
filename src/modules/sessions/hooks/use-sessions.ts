'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { queryKeys } from '@/lib/query';
import { isClientActionError } from '@/lib/server-api/action-result';
import { toast } from '@/lib/toast';
import { useAuthStore } from '@/store';
import { sessionsApi } from '../api/sessions.api';
import type { SessionItem } from '../types/sessions.types';

export function useSessions(initialData?: SessionItem[]) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return useQuery({
    queryKey: queryKeys.auth.sessions(),
    queryFn: () => sessionsApi.getSessions(),
    enabled: isAuthenticated || Boolean(initialData),
    initialData,
    retry: false,
  });
}

export function useRevokeSession() {
  const queryClient = useQueryClient();
  const t = useTranslations();

  return useMutation({
    mutationFn: (sessionId: string) => sessionsApi.revokeSession(sessionId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.auth.sessions() });
      toast.success(t('security.sessionRevoked'));
    },
    onError: (error) => {
      toast.error(t('toast.error'), {
        description: isClientActionError(error) ? error.message : t('security.revokeFailed'),
      });
    },
  });
}

export function useRevokeAllSessions() {
  const queryClient = useQueryClient();
  const t = useTranslations();

  return useMutation({
    mutationFn: () => sessionsApi.revokeAllOtherSessions(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.auth.sessions() });
      toast.success(t('security.allSessionsRevoked'));
    },
    onError: (error) => {
      toast.error(t('toast.error'), {
        description: isClientActionError(error) ? error.message : t('security.revokeAllFailed'),
      });
    },
  });
}
