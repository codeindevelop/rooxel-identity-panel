'use client';

import { useTranslations } from 'next-intl';
import { NotificationsListCard } from '../components/NotificationsListCard';
import { NotificationStack } from '../components/NotificationStack';
import { useNotificationsCenter } from '../hooks/use-notifications';

export function NotificationsView() {
  const t = useTranslations();
  const center = useNotificationsCenter();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold tracking-tight">
          {t('navigation.notifications')}
        </h1>
        <p className="mt-1 text-muted-foreground">{t('notifications.description')}</p>
      </div>

      <NotificationStack />

      <NotificationsListCard
        notifications={center.notifications}
        totalCount={center.totalCount}
        unreadCount={center.unreadCount}
        filter={center.filter}
        onFilterChange={center.setFilter}
        onMarkRead={center.markRead}
        onMarkAllRead={center.markAllRead}
        onRemove={center.removeNotification}
        onClearAll={center.clearNotifications}
      />
    </div>
  );
}
