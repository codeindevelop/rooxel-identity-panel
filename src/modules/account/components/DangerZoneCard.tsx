'use client';

import { useTranslations } from 'next-intl';
import { AppIcon } from '@/core/icons';
import { Alert, AlertDescription } from '@/core/ui/alert';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';

export function DangerZoneCard() {
  const t = useTranslations();

  return (
    <div className="space-y-6">
      <Card className="border-amber-500/40">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AppIcon name="download" className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            {t('account.dataExport')}
          </CardTitle>
          <CardDescription>{t('account.dataExportDescription')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button type="button" variant="outline" disabled>
            <AppIcon name="download" className="me-2 h-4 w-4" />
            {t('account.requestDataExport')}
          </Button>
          <Alert>
            <AppIcon name="info" className="h-4 w-4" />
            <AlertDescription>{t('account.backendPendingNotice')}</AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      <Card className="border-destructive/40">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <AppIcon name="trash" className="h-5 w-5" />
            {t('account.deleteAccount')}
          </CardTitle>
          <CardDescription>{t('account.deleteAccountDescription')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button type="button" variant="destructive" disabled>
            <AppIcon name="trash" className="me-2 h-4 w-4" />
            {t('account.deleteAccount')}
          </Button>
          <Alert>
            <AppIcon name="info" className="h-4 w-4" />
            <AlertDescription>{t('account.backendPendingNotice')}</AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}
