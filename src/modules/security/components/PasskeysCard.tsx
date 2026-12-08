'use client';

import { useLocale, useTranslations } from 'next-intl';
import { AppIcon } from '@/core/icons';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { Skeleton } from '@/core/ui/skeleton';
import { formatDate } from '@/lib/jalali-datetime';
import { isClientActionError } from '@/lib/server-api/action-result';
import { useRegisterPasskey, useSecurityPasskeys } from '../hooks/use-security';

export function PasskeysCard() {
  const t = useTranslations();
  const locale = useLocale();
  const passkeysQuery = useSecurityPasskeys();
  const registerPasskey = useRegisterPasskey();
  const passkeys = passkeysQuery.data ?? [];

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <AppIcon name="fingerprint" className="h-5 w-5" />
            {t('security.passkeys')}
          </CardTitle>
          <CardDescription>{t('security.passkeysDescription')}</CardDescription>
        </div>
        <Button
          type="button"
          onClick={() => registerPasskey.mutate()}
          loading={registerPasskey.isPending}
        >
          <AppIcon name="fingerprint" className="me-2 h-4 w-4" />
          {t('security.addPasskey')}
        </Button>
      </CardHeader>
      <CardContent>
        {passkeysQuery.isLoading ? (
          <Skeleton className="h-24 w-full" />
        ) : passkeysQuery.isError ? (
          <div className="space-y-3 rounded-lg border border-dashed p-6 text-center">
            <AppIcon name="alertTriangle" className="mx-auto h-8 w-8 text-muted-foreground" />
            <div className="space-y-1">
              <p className="font-medium">{t('security.passkeysUnavailableTitle')}</p>
              <p className="text-sm text-muted-foreground">
                {isClientActionError(passkeysQuery.error)
                  ? passkeysQuery.error.message
                  : t('security.passkeysUnavailableDescription')}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => passkeysQuery.refetch()}
            >
              <AppIcon name="refresh" className="me-2 h-4 w-4" />
              {t('common.retry')}
            </Button>
          </div>
        ) : passkeys.length === 0 ? (
          <div className="py-8 text-center text-muted-foreground">
            <AppIcon name="fingerprint" className="mx-auto mb-3 h-10 w-10 opacity-50" />
            <p>{t('security.noPasskeysYet')}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {passkeys.map((passkey) => (
              <div
                key={passkey.id}
                className="flex items-center justify-between gap-4 rounded-lg border p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                    <AppIcon name="fingerprint" className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{passkey.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(passkey.createdAt, { locale })}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
