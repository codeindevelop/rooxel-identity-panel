'use client';

import { useLocale, useTranslations } from 'next-intl';
import { AppIcon } from '@/core/icons';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { Skeleton } from '@/core/ui/skeleton';
import { formatDateTime } from '@/lib/jalali-datetime';
import { isClientActionError } from '@/lib/server-api/action-result';
import { useSecurityEvents } from '../hooks/use-security';

export function SecurityEventsCard() {
  const t = useTranslations();
  const locale = useLocale();
  const eventsQuery = useSecurityEvents(1, 15);
  const events = eventsQuery.data?.data ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AppIcon name="pulse" className="h-5 w-5" />
          {t('activity.activityLog')}
        </CardTitle>
        <CardDescription>{t('security.eventsDescription')}</CardDescription>
      </CardHeader>
      <CardContent>
        {eventsQuery.isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : eventsQuery.isError ? (
          <div className="space-y-3 rounded-lg border border-dashed p-6 text-center">
            <AppIcon name="alertTriangle" className="mx-auto h-8 w-8 text-muted-foreground" />
            <div className="space-y-1">
              <p className="font-medium">{t('security.eventsUnavailableTitle')}</p>
              <p className="text-sm text-muted-foreground">
                {isClientActionError(eventsQuery.error)
                  ? eventsQuery.error.message
                  : t('security.eventsUnavailableDescription')}
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => eventsQuery.refetch()}>
              <AppIcon name="refresh" className="me-2 h-4 w-4" />
              {t('common.retry')}
            </Button>
          </div>
        ) : events.length === 0 ? (
          <div className="py-8 text-center text-muted-foreground">
            <AppIcon name="pulse" className="mx-auto mb-3 h-10 w-10 opacity-50" />
            <p>{t('activity.noActivity')}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {events.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-2 rounded-lg border p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-medium">{item.description || item.type}</p>
                  <p className="text-xs text-muted-foreground">
                    {[item.location, item.device, item.ip].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <span className="text-xs text-muted-foreground">
                  {formatDateTime(item.timestamp, { locale })}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
