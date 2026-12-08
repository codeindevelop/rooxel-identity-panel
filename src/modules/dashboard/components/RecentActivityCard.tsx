'use client';

import { useLocale, useTranslations } from 'next-intl';
import { AppIcon } from '@/core/icons';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { ScrollArea } from '@/core/ui/scroll-area';
import { Skeleton } from '@/core/ui/skeleton';
import { formatRelativeTime } from '@/lib/jalali-datetime';
import { isClientActionError } from '@/lib/server-api/action-result';
import type { DashboardActivityItem } from '../types/dashboard.types';

interface RecentActivityCardProps {
  activities: DashboardActivityItem[];
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
}

function getActivityIcon(type: string) {
  switch (type) {
    case 'login':
      return <AppIcon name="lock" className="size-4 text-teal-600 dark:text-teal-400" />;
    case 'logout':
      return <AppIcon name="lock" className="size-4 text-muted-foreground" />;
    case 'passwordChange':
      return <AppIcon name="key" className="size-4 text-amber-600 dark:text-[#FFC000]" />;
    case 'emailChange':
      return <AppIcon name="mail" className="size-4 text-primary" />;
    case 'mfaEnabled':
      return <AppIcon name="shield" className="size-4 text-teal-600 dark:text-teal-400" />;
    case 'mfaDisabled':
      return <AppIcon name="shield" className="size-4 text-destructive" />;
    case 'deviceAdded':
      return <AppIcon name="monitor" className="size-4 text-primary" />;
    case 'deviceRemoved':
      return <AppIcon name="monitor" className="size-4 text-destructive" />;
    case 'sessionRevoked':
      return <AppIcon name="layers" className="size-4 text-amber-600 dark:text-[#FFC000]" />;
    default:
      return <AppIcon name="pulse" className="size-4 text-muted-foreground" />;
  }
}

export function RecentActivityCard({
  activities,
  isLoading,
  isError,
  error,
  onRetry,
}: RecentActivityCardProps) {
  const t = useTranslations();
  const locale = useLocale();

  const activityLabels: Record<string, string> = {
    login: t('activity.login'),
    logout: t('activity.logout'),
    passwordChange: t('activity.passwordChange'),
    emailChange: t('activity.emailChange'),
    mfaEnabled: t('activity.mfaEnabled'),
    mfaDisabled: t('activity.mfaDisabled'),
    deviceAdded: t('activity.deviceAdded'),
    deviceRemoved: t('activity.deviceRemoved'),
    sessionRevoked: t('activity.sessionRevoked'),
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AppIcon name="pulse" className="size-4" />
          {t('dashboard.recentActivity')}
        </CardTitle>
        <CardDescription>{t('dashboard.recentActivityDescription')}</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : isError ? (
          <div className="space-y-3 rounded-lg border border-dashed p-6 text-center">
            <AppIcon name="alertTriangle" className="mx-auto size-8 text-muted-foreground" />
            <div className="space-y-1">
              <p className="font-medium">{t('dashboard.activityUnavailableTitle')}</p>
              <p className="text-sm text-muted-foreground">
                {isClientActionError(error)
                  ? error.message
                  : t('dashboard.activityUnavailableDescription')}
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={onRetry}>
              <AppIcon name="refresh" className="me-2 size-4" />
              {t('common.retry')}
            </Button>
          </div>
        ) : activities.length === 0 ? (
          <div className="py-8 text-center text-muted-foreground">
            <AppIcon name="pulse" className="mx-auto mb-3 size-10 opacity-50" />
            <p>{t('activity.noActivity')}</p>
          </div>
        ) : (
          <ScrollArea className="h-72 pe-2">
            <div className="space-y-4">
              {activities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-4">
                  <div className="shrink-0 rounded-lg bg-muted p-2">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-medium">
                        {activityLabels[activity.type] || activity.type}
                      </p>
                      <span className="whitespace-nowrap text-xs text-muted-foreground">
                        {formatRelativeTime(activity.timestamp, { locale })}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{activity.description}</p>
                    {activity.ip || activity.location || activity.device ? (
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        {activity.location ? (
                          <span className="flex items-center gap-1">
                            <AppIcon name="mapPin" className="size-3" />
                            {activity.location}
                          </span>
                        ) : null}
                        {activity.device ? <span>{activity.device}</span> : null}
                        {activity.ip ? <span>{activity.ip}</span> : null}
                      </div>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
