'use client';

import { useLocale, useTranslations } from 'next-intl';
import { AppIcon, type SolarIconName } from '@/core/icons';
import { Button } from '@/core/ui/button';
import { Card, CardContent } from '@/core/ui/card';
import { Skeleton } from '@/core/ui/skeleton';
import { cn } from '@/core/utils/cn';
import type { CanonicalPathname } from '@/i18n';
import { Link } from '@/i18n/navigation';
import { formatLocaleNumber } from '@/lib/format-locale-number';
import type { CurrentUser } from '@/store';

interface OverviewCardsProps {
  user: CurrentUser | null;
  securityScore: number;
  activeSessionCount: number | null;
  sessionsLoading: boolean;
}

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: SolarIconName;
  iconClassName: string;
  href?: CanonicalPathname;
  loading?: boolean;
}

function MetricCard({
  title,
  value,
  subtitle,
  icon,
  iconClassName,
  href,
  loading,
}: MetricCardProps) {
  const t = useTranslations();

  if (loading) {
    return (
      <Card>
        <CardContent className="space-y-3 pt-6">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-3 w-36" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="truncate text-2xl font-bold tracking-tight">{value}</p>
            <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
          </div>
          <div className={cn('shrink-0 rounded-xl p-3', iconClassName)}>
            <AppIcon name={icon} className="size-5" />
          </div>
        </div>
        {href ? (
          <Button variant="ghost" size="sm" asChild className="mt-4 w-full justify-between px-2">
            <Link href={href}>
              <span>{t('dashboard.viewAll')}</span>
              <AppIcon name="arrowRight" className="size-3.5 rtl:rotate-180" />
            </Link>
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}

export function OverviewCards({
  user,
  securityScore,
  activeSessionCount,
  sessionsLoading,
}: OverviewCardsProps) {
  const t = useTranslations();
  const locale = useLocale();

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <MetricCard
        title={t('dashboard.activeSessions')}
        value={
          activeSessionCount !== null ? formatLocaleNumber(activeSessionCount, { locale }) : '—'
        }
        subtitle={
          activeSessionCount === null
            ? t('sessions.unavailableTitle')
            : t('dashboard.activeSessionsDescription')
        }
        icon="layers"
        iconClassName="bg-primary/10 text-primary"
        href="/sessions"
        loading={sessionsLoading}
      />

      <MetricCard
        title={t('dashboard.securityScore')}
        value={`${formatLocaleNumber(securityScore, { locale })}/${formatLocaleNumber(100, { locale })}`}
        subtitle={t('dashboard.accountStatus')}
        icon="shieldCheck"
        iconClassName="bg-teal-500/10 text-teal-600 dark:text-teal-400"
        href="/security"
      />

      <MetricCard
        title={t('account.emailAddress')}
        value={user?.emailVerified ? t('account.emailVerified') : t('account.emailNotVerified')}
        subtitle={user?.email || '—'}
        icon={user?.emailVerified ? 'checkCircle' : 'mail'}
        iconClassName={
          user?.emailVerified
            ? 'bg-teal-500/10 text-teal-600 dark:text-teal-400'
            : 'bg-[#FFC000]/15 text-amber-600 dark:text-[#FFC000]'
        }
        href="/account"
      />

      <MetricCard
        title={t('security.mfa')}
        value={user?.mfaEnabled ? t('common.enabled') : t('common.disabled')}
        subtitle={t('security.authenticatorApp')}
        icon={user?.mfaEnabled ? 'shield' : 'dangerCircle'}
        iconClassName={
          user?.mfaEnabled
            ? 'bg-primary/10 text-primary'
            : 'bg-[#FFC000]/15 text-amber-600 dark:text-[#FFC000]'
        }
        href="/security"
      />
    </div>
  );
}
