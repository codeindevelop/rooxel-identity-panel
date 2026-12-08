'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { SessionListCard } from '../components/SessionListCard';
import { useRevokeAllSessions, useRevokeSession, useSessions } from '../hooks/use-sessions';
import type { SessionItem } from '../types/sessions.types';

interface SessionsViewProps {
  initialSessions?: SessionItem[];
}

export function SessionsView({ initialSessions }: SessionsViewProps) {
  const t = useTranslations();
  const sessionsQuery = useSessions(initialSessions);
  const revokeSession = useRevokeSession();
  const revokeAll = useRevokeAllSessions();
  const [revokingId, setRevokingId] = React.useState<string | null>(null);

  const handleRevoke = (sessionId: string) => {
    setRevokingId(sessionId);
    revokeSession.mutate(sessionId, {
      onSettled: () => setRevokingId(null),
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold tracking-tight">
          {t('navigation.sessions')}
        </h1>
        <p className="mt-1 text-muted-foreground">{t('security.activeSessionsDescription')}</p>
      </div>

      <SessionListCard
        sessions={sessionsQuery.data ?? []}
        isLoading={sessionsQuery.isLoading}
        isError={sessionsQuery.isError}
        error={sessionsQuery.error}
        onRetry={() => void sessionsQuery.refetch()}
        onRevokeSession={handleRevoke}
        onRevokeAll={() => revokeAll.mutate()}
        revokingSessionId={revokingId}
        isRevokingAll={revokeAll.isPending}
      />
    </div>
  );
}
