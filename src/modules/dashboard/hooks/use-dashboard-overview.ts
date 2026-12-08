'use client';

import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query';
import { useSessions, type SessionItem } from '@/modules/sessions';
import { useAuthStore, type CurrentUser } from '@/store';
import { dashboardApi } from '../api/dashboard.api';
import type { DashboardActivityItem } from '../types/dashboard.types';

export function computeSecurityScore(user: CurrentUser | null): number {
  let score = 40;
  if (user?.emailVerified) score += 20;
  if (user?.mfaEnabled) score += 25;
  if (user?.phoneVerified) score += 15;
  return Math.min(score, 100);
}

export function useDashboardOverview(options?: {
  initialSessions?: SessionItem[];
  initialActivity?: DashboardActivityItem[];
}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);

  const sessionsQuery = useSessions(options?.initialSessions);

  const activityQuery = useQuery({
    queryKey: queryKeys.auth.activity({ page: 1, limit: 10 }),
    queryFn: () => dashboardApi.getActivity({ page: 1, limit: 10 }),
    enabled: isAuthenticated || Boolean(options?.initialActivity),
    initialData: options?.initialActivity,
    retry: false,
  });

  return {
    user,
    securityScore: computeSecurityScore(user),
    sessionsQuery,
    activityQuery,
  };
}
