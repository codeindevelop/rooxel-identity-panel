'use client';

import { useLocale, useTranslations } from 'next-intl';
import { AppIcon, type SolarIconName } from '@/core/icons';
import { Badge } from '@/core/ui/badge';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { Skeleton } from '@/core/ui/skeleton';
import { cn } from '@/core/utils/cn';
import { formatDateTime } from '@/lib/jalali-datetime';
import { isClientActionError } from '@/lib/server-api/action-result';
import type { SessionItem } from '../types/sessions.types';

interface SessionListCardProps {
  sessions: SessionItem[];
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
  onRevokeSession: (sessionId: string) => void;
  onRevokeAll: () => void;
  revokingSessionId: string | null;
  isRevokingAll: boolean;
}

function getSessionDeviceIcon(deviceName: string): SolarIconName {
  const normalized = deviceName.toLowerCase();
  if (
    normalized.includes('phone') ||
    normalized.includes('mobile') ||
    normalized.includes('ios') ||
    normalized.includes('android')
  ) {
    return 'smartphone';
  }
  if (normalized.includes('ipad') || normalized.includes('tablet')) {
    return 'tablet';
  }
  return 'monitor';
}

export function SessionListCard({
  sessions,
  isLoading,
  isError,
  error,
  onRetry,
  onRevokeSession,
  onRevokeAll,
  revokingSessionId,
  isRevokingAll,
}: SessionListCardProps) {
  const t = useTranslations();
  const locale = useLocale();

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <AppIcon name="layers" className="size-5" />
            {t('security.activeSessions')}
          </CardTitle>
          <CardDescription>{t('security.activeSessionsDescription')}</CardDescription>
        </div>
        {sessions.length > 1 ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRevokeAll}
            loading={isRevokingAll}
          >
            <AppIcon name="logout" className="me-2 size-4" />
            {t('security.revokeAllOtherSessions')}
          </Button>
        ) : null}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : isError ? (
          <div className="space-y-3 rounded-lg border border-dashed p-6 text-center">
            <AppIcon name="alertTriangle" className="mx-auto size-8 text-muted-foreground" />
            <div className="space-y-1">
              <p className="font-medium">{t('sessions.unavailableTitle')}</p>
              <p className="text-sm text-muted-foreground">
                {isClientActionError(error) ? error.message : t('sessions.unavailableDescription')}
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={onRetry}>
              <AppIcon name="refresh" className="me-2 size-4" />
              {t('common.retry')}
            </Button>
          </div>
        ) : sessions.length === 0 ? (
          <div className="py-8 text-center text-muted-foreground">
            <AppIcon name="layers" className="mx-auto mb-3 size-10 opacity-50" />
            <p>{t('security.noActiveSessions')}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((session) => {
              const deviceIcon = getSessionDeviceIcon(session.device || session.os || '');
              return (
                <div
                  key={session.id}
                  className={cn(
                    'flex flex-col justify-between gap-4 rounded-xl border p-4 sm:flex-row sm:items-center',
                    session.current && 'border-primary/25 bg-primary/5'
                  )}
                >
                  <div className="flex items-start gap-4">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted">
                      <AppIcon name={deviceIcon} className="size-5 text-muted-foreground" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium">{session.device}</span>
                        {session.current ? (
                          <Badge variant="secondary" className="gap-1">
                            <AppIcon name="check" className="size-3" />
                            {t('security.currentSession')}
                          </Badge>
                        ) : null}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {[session.browser, session.os].filter(Boolean).join(' · ')}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        {session.ip ? <span>{session.ip}</span> : null}
                        {session.location ? <span>{session.location}</span> : null}
                        {session.lastActive ? (
                          <span>
                            {t('security.lastActive')}{' '}
                            {formatDateTime(session.lastActive, { locale })}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                  {!session.current ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => onRevokeSession(session.id)}
                      loading={revokingSessionId === session.id}
                      className="text-destructive hover:text-destructive"
                    >
                      <AppIcon name="logout" className="me-2 size-4" />
                      {t('security.revoke')}
                    </Button>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
