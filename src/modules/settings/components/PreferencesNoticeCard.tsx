'use client';

import { useTranslations } from 'next-intl';
import { AppIcon } from '@/core/icons';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';

interface PreferencesNoticeCardProps {
  kind: 'notifications' | 'privacy';
}

export function PreferencesNoticeCard({ kind }: PreferencesNoticeCardProps) {
  const t = useTranslations();
  const isNotifications = kind === 'notifications';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AppIcon name={isNotifications ? 'bell' : 'shield'} className="h-5 w-5" />
          {isNotifications ? t('settings.notifications') : t('settings.privacy')}
        </CardTitle>
        <CardDescription>
          {isNotifications
            ? t('settings.notificationsDescription')
            : t('settings.privacyDescription')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-start gap-3 rounded-lg border border-dashed bg-muted/40 p-5">
          <AppIcon name="info" className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
          <div className="space-y-1 text-sm">
            <p className="font-medium">{t('settings.backendPendingTitle')}</p>
            <p className="text-muted-foreground">{t('settings.backendPendingDescription')}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
