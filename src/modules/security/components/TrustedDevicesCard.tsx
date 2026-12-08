'use client';

import { useLocale, useTranslations } from 'next-intl';
import { AppIcon, type SolarIconName } from '@/core/icons';
import { Badge } from '@/core/ui/badge';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { Skeleton } from '@/core/ui/skeleton';
import { formatDateTime } from '@/lib/jalali-datetime';
import { isClientActionError } from '@/lib/server-api/action-result';
import { useRemoveDevice, useSecurityDevices } from '../hooks/use-security';

function resolveDeviceIconName(type: string): SolarIconName {
  switch (type) {
    case 'mobile':
      return 'smartphone';
    case 'tablet':
      return 'tablet';
    default:
      return 'monitor';
  }
}

export function TrustedDevicesCard() {
  const t = useTranslations();
  const locale = useLocale();
  const devicesQuery = useSecurityDevices();
  const removeDevice = useRemoveDevice();
  const devices = devicesQuery.data ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AppIcon name="devices" className="h-5 w-5" />
          {t('security.trustedDevices')}
        </CardTitle>
        <CardDescription>{t('security.trustedDevicesDescription')}</CardDescription>
      </CardHeader>
      <CardContent>
        {devicesQuery.isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : devicesQuery.isError ? (
          <div className="space-y-3 rounded-lg border border-dashed p-6 text-center">
            <AppIcon name="alertTriangle" className="mx-auto h-8 w-8 text-muted-foreground" />
            <div className="space-y-1">
              <p className="font-medium">{t('security.devicesUnavailableTitle')}</p>
              <p className="text-sm text-muted-foreground">
                {isClientActionError(devicesQuery.error)
                  ? devicesQuery.error.message
                  : t('security.devicesUnavailableDescription')}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => devicesQuery.refetch()}
            >
              <AppIcon name="refresh" className="me-2 h-4 w-4" />
              {t('common.retry')}
            </Button>
          </div>
        ) : devices.length === 0 ? (
          <div className="py-8 text-center text-muted-foreground">
            <AppIcon name="devices" className="mx-auto mb-3 h-10 w-10 opacity-50" />
            <p>{t('security.noTrustedDevices')}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {devices.map((device) => (
              <div
                key={device.id}
                className="flex flex-col justify-between gap-4 rounded-lg border p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-muted">
                    <AppIcon name={resolveDeviceIconName(device.type)} className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{device.name}</span>
                      {device.trusted && (
                        <Badge variant="secondary" className="gap-1">
                          <AppIcon name="check" className="h-3 w-3" />
                          {t('security.trusted')}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {t('security.lastActive')}{' '}
                      {formatDateTime(device.lastActive, { locale })}
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeDevice.mutate(device.id)}
                  loading={removeDevice.isPending}
                >
                  <AppIcon name="trash" className="me-2 h-4 w-4" />
                  {t('security.remove')}
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
