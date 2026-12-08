'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { AppIcon } from '@/core/icons';
import { Button } from '@/core/ui/button';
import { Link } from '@/i18n/navigation';
import {
  SessionListCard,
  useRevokeAllSessions,
  useRevokeSession,
  type SessionItem,
} from '@/modules/sessions';
import { AccountSummaryCard } from '../components/AccountSummaryCard';
import { OverviewCards } from '../components/OverviewCards';
import { QuickActionsCard } from '../components/QuickActionsCard';
import { RecentActivityCard } from '../components/RecentActivityCard';
import { useDashboardOverview } from '../hooks/use-dashboard-overview';
import type { DashboardActivityItem } from '../types/dashboard.types';

interface DashboardViewProps {
  initialSessions?: SessionItem[];
  initialActivity?: DashboardActivityItem[];
}

export function DashboardView({ initialSessions, initialActivity }: DashboardViewProps) {
  const t = useTranslations();
  const { user, securityScore, sessionsQuery, activityQuery } = useDashboardOverview({
    initialSessions,
    initialActivity,
  });
  const revokeSession = useRevokeSession();
  const revokeAll = useRevokeAllSessions();
  const [revokingId, setRevokingId] = React.useState<string | null>(null);

  const handleRevokeSession = (sessionId: string) => {
    setRevokingId(sessionId);
    revokeSession.mutate(sessionId, {
      onSettled: () => setRevokingId(null),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight">
            {t('dashboard.welcome')},{' '}
            {user?.displayName || user?.username || user?.email?.split('@')[0] || t('common.user')}
          </h1>
          <p className="mt-1 text-muted-foreground">{t('dashboard.welcomeDescription')}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link href="/profile">
              <AppIcon name="user" className="me-2 size-4" />
              {t('navigation.profile')}
            </Link>
          </Button>
          <Button asChild>
            <Link href="/settings">
              <AppIcon name="settings" className="me-2 size-4" />
              {t('navigation.settings')}
            </Link>
          </Button>
        </div>
      </div>

      <OverviewCards
        user={user}
        securityScore={securityScore}
        activeSessionCount={sessionsQuery.data ? sessionsQuery.data.length : null}
        sessionsLoading={sessionsQuery.isLoading}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <RecentActivityCard
            activities={activityQuery.data ?? []}
            isLoading={activityQuery.isLoading}
            isError={activityQuery.isError}
            error={activityQuery.error}
            onRetry={() => void activityQuery.refetch()}
          />

          <SessionListCard
            sessions={sessionsQuery.data ?? []}
            isLoading={sessionsQuery.isLoading}
            isError={sessionsQuery.isError}
            error={sessionsQuery.error}
            onRetry={() => void sessionsQuery.refetch()}
            onRevokeSession={handleRevokeSession}
            onRevokeAll={() => revokeAll.mutate()}
            revokingSessionId={revokingId}
            isRevokingAll={revokeAll.isPending}
          />
        </div>

        <div className="space-y-6">
          <AccountSummaryCard user={user} securityScore={securityScore} />
          <QuickActionsCard />
        </div>
      </div>
    </div>
  );
}
