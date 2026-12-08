'use client';

import { useLocale, useTranslations } from 'next-intl';
import { AppIcon, type SolarIconName } from '@/core/icons';
import { Badge } from '@/core/ui/badge';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { cn } from '@/core/utils/cn';
import { Link } from '@/i18n/navigation';
import { formatLocaleNumber } from '@/lib/format-locale-number';
import { formatRelativeTime } from '@/lib/jalali-datetime';
import type { CanonicalPathname } from '@/i18n';
import type { AppNotification } from '@/store';
import type { NotificationFilter } from '../types/notifications.types';

interface NotificationsListCardProps {
  notifications: AppNotification[];
  totalCount: number;
  unreadCount: number;
  filter: NotificationFilter;
  onFilterChange: (filter: NotificationFilter) => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onRemove: (id: string) => void;
  onClearAll: () => void;
}

function getNotificationMeta(type: AppNotification['type']): {
  icon: SolarIconName;
  iconClass: string;
} {
  switch (type) {
    case 'success':
      return { icon: 'checkCircle', iconClass: 'text-teal-600 dark:text-teal-400' };
    case 'error':
      return { icon: 'dangerCircle', iconClass: 'text-destructive' };
    case 'warning':
      return { icon: 'alertTriangle', iconClass: 'text-amber-600 dark:text-[#FFC000]' };
    default:
      return { icon: 'info', iconClass: 'text-primary' };
  }
}

export function NotificationsListCard({
  notifications,
  totalCount,
  unreadCount,
  filter,
  onFilterChange,
  onMarkRead,
  onMarkAllRead,
  onRemove,
  onClearAll,
}: NotificationsListCardProps) {
  const t = useTranslations();
  const locale = useLocale();

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <AppIcon name="bell" className="size-5" />
            {t('navigation.notifications')}
            {unreadCount > 0 ? (
              <Badge variant="secondary">{formatLocaleNumber(unreadCount, { locale })}</Badge>
            ) : null}
          </CardTitle>
          <CardDescription>{t('notifications.description')}</CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={filter === 'all' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => onFilterChange('all')}
          >
            {t('common.all')} ({formatLocaleNumber(totalCount, { locale })})
          </Button>
          <Button
            type="button"
            variant={filter === 'unread' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => onFilterChange('unread')}
          >
            {t('notifications.unread')} ({formatLocaleNumber(unreadCount, { locale })})
          </Button>
          {unreadCount > 0 ? (
            <Button type="button" variant="outline" size="sm" onClick={onMarkAllRead}>
              <AppIcon name="check" className="me-1.5 size-3.5" />
              {t('notifications.markAllRead')}
            </Button>
          ) : null}
          {totalCount > 0 ? (
            <Button type="button" variant="ghost" size="sm" onClick={onClearAll}>
              <AppIcon name="trash" className="me-1.5 size-3.5" />
              {t('common.clear')}
            </Button>
          ) : null}
        </div>
      </CardHeader>

      <CardContent>
        {notifications.length === 0 ? (
          <div className="space-y-3 rounded-lg border border-dashed p-8 text-center">
            <AppIcon name="bell" className="mx-auto size-10 text-muted-foreground opacity-60" />
            <div className="mx-auto max-w-md space-y-1">
              <p className="font-medium">{t('notifications.emptyTitle')}</p>
              <p className="text-sm text-muted-foreground">{t('notifications.emptyDescription')}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((item) => {
              const meta = getNotificationMeta(item.type);
              return (
                <div
                  key={item.id}
                  className={cn(
                    'flex items-start justify-between gap-4 rounded-xl border p-4 transition-colors',
                    !item.read && 'border-primary/25 bg-primary/5'
                  )}
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="mt-0.5 shrink-0">
                      <AppIcon name={meta.icon} className={cn('size-5', meta.iconClass)} />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-medium">{item.title}</p>
                        {!item.read ? (
                          <Badge variant="secondary">{t('notifications.new')}</Badge>
                        ) : null}
                      </div>
                      {item.message ? (
                        <p className="text-sm text-muted-foreground">{item.message}</p>
                      ) : null}
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span>{formatRelativeTime(item.timestamp, { locale })}</span>
                        {item.action?.href ? (
                          <Link
                            href={item.action.href as CanonicalPathname}
                            className="font-medium text-primary hover:underline"
                          >
                            {item.action.label}
                          </Link>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    {!item.read ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => onMarkRead(item.id)}
                        aria-label={t('notifications.markRead')}
                      >
                        <AppIcon name="check" className="size-4" />
                      </Button>
                    ) : null}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onRemove(item.id)}
                      aria-label={t('common.delete')}
                    >
                      <AppIcon name="close" className="size-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
