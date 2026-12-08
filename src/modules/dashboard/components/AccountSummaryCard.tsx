'use client';

import { useLocale, useTranslations } from 'next-intl';
import { AppIcon } from '@/core/icons';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/core/ui/card';
import { cn } from '@/core/utils/cn';
import { Link } from '@/i18n/navigation';
import { formatLocaleNumber } from '@/lib/format-locale-number';
import { formatDate } from '@/lib/jalali-datetime';
import type { CurrentUser } from '@/store';

interface AccountSummaryCardProps {
  user: CurrentUser | null;
  securityScore: number;
}

export function AccountSummaryCard({ user, securityScore }: AccountSummaryCardProps) {
  const t = useTranslations();
  const locale = useLocale();

  const barColor =
    securityScore >= 80
      ? 'bg-teal-500'
      : securityScore >= 60
        ? 'bg-[#FFC000]'
        : 'bg-destructive';
  const textColor =
    securityScore >= 80
      ? 'text-teal-600 dark:text-teal-400'
      : securityScore >= 60
        ? 'text-amber-600 dark:text-[#FFC000]'
        : 'text-destructive';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AppIcon name="shield" className="size-4" />
          {t('dashboard.securityScore')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">
              {t('dashboard.securityScore')}
            </span>
            <span className={cn('text-2xl font-bold', textColor)}>
              {formatLocaleNumber(securityScore, { locale })}/
              {formatLocaleNumber(100, { locale })}
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={cn('h-full transition-all duration-500', barColor)}
              style={{ width: `${securityScore}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-3">
            <div
              className={cn(
                'shrink-0 rounded-lg p-2',
                user?.emailVerified
                  ? 'bg-teal-500/10 text-teal-600 dark:text-teal-400'
                  : 'bg-[#FFC000]/15 text-amber-600 dark:text-[#FFC000]'
              )}
            >
              <AppIcon name={user?.emailVerified ? 'checkCircle' : 'dangerCircle'} className="size-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{t('account.emailVerified')}</p>
              <p className="text-xs text-muted-foreground">
                {user?.emailVerified ? t('common.enabled') : t('common.disabled')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-3">
            <div
              className={cn(
                'shrink-0 rounded-lg p-2',
                user?.mfaEnabled
                  ? 'bg-teal-500/10 text-teal-600 dark:text-teal-400'
                  : 'bg-[#FFC000]/15 text-amber-600 dark:text-[#FFC000]'
              )}
            >
              <AppIcon name={user?.mfaEnabled ? 'shield' : 'dangerCircle'} className="size-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{t('security.mfa')}</p>
              <p className="text-xs text-muted-foreground">
                {user?.mfaEnabled ? t('common.enabled') : t('common.disabled')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-3">
            <div
              className={cn(
                'shrink-0 rounded-lg p-2',
                user?.phoneVerified
                  ? 'bg-teal-500/10 text-teal-600 dark:text-teal-400'
                  : 'bg-muted text-muted-foreground'
              )}
            >
              <AppIcon name={user?.phoneVerified ? 'checkCircle' : 'dangerCircle'} className="size-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{t('account.phoneVerified')}</p>
              <p className="text-xs text-muted-foreground">
                {user?.phoneVerified ? t('common.enabled') : t('common.disabled')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-3">
            <div className="shrink-0 rounded-lg bg-primary/10 p-2 text-primary">
              <AppIcon name="clock" className="size-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{t('dashboard.accountAge')}</p>
              <p className="text-xs text-muted-foreground">
                {user?.createdAt ? formatDate(user.createdAt, { locale }) : '—'}
              </p>
            </div>
          </div>
        </div>

        <Button variant="outline" asChild className="w-full">
          <Link href="/security">
            <span>{t('dashboard.improveSecurity')}</span>
            <AppIcon name="arrowRight" className="ms-1.5 size-3.5 rtl:rotate-180" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
