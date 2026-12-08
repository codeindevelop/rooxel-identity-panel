'use client';

import { useLocale, useTranslations } from 'next-intl';
import { AppIcon, type SolarIconName } from '@/core/icons';
import { Button } from '@/core/ui/button';
import { cn } from '@/core/utils/cn';
import { formatLocaleNumber } from '@/lib/format-locale-number';
import { Link } from '@/i18n/navigation';
import { useAuthStore } from '@/store';

export type SupportedHttpErrorCode =
  | 400
  | 401
  | 403
  | 404
  | 408
  | 429
  | 500
  | 502
  | 503;

interface ErrorPageProps {
  statusCode: SupportedHttpErrorCode;
  onRetry?: () => void;
}

const ERROR_META: Record<
  SupportedHttpErrorCode,
  {
    toneClass: string;
    badgeBgClass: string;
    icon: SolarIconName;
    showRetry?: boolean;
    signInPrimary?: boolean;
  }
> = {
  400: {
    toneClass: 'text-amber-600 dark:text-amber-400',
    badgeBgClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    icon: 'dangerCircle',
  },
  401: {
    toneClass: 'text-primary',
    badgeBgClass: 'bg-primary/10 text-primary',
    icon: 'lockKeyhole',
    signInPrimary: true,
  },
  403: {
    toneClass: 'text-destructive',
    badgeBgClass: 'bg-destructive/10 text-destructive',
    icon: 'shield',
  },
  404: {
    toneClass: 'text-muted-foreground',
    badgeBgClass: 'bg-muted text-foreground',
    icon: 'search',
  },
  408: {
    toneClass: 'text-amber-600 dark:text-amber-400',
    badgeBgClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    icon: 'hourglass',
    showRetry: true,
  },
  429: {
    toneClass: 'text-amber-600 dark:text-amber-400',
    badgeBgClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    icon: 'alertTriangle',
    showRetry: true,
  },
  500: {
    toneClass: 'text-destructive',
    badgeBgClass: 'bg-destructive/10 text-destructive',
    icon: 'server',
    showRetry: true,
  },
  502: {
    toneClass: 'text-destructive',
    badgeBgClass: 'bg-destructive/10 text-destructive',
    icon: 'server',
    showRetry: true,
  },
  503: {
    toneClass: 'text-amber-600 dark:text-amber-400',
    badgeBgClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    icon: 'server',
    showRetry: true,
  },
};

export function ErrorPage({ statusCode, onRetry }: ErrorPageProps) {
  const t = useTranslations();
  const locale = useLocale();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const meta = ERROR_META[statusCode];

  const handleRetry = () => {
    if (onRetry) {
      onRetry();
      return;
    }
    window.location.reload();
  };

  return (
    <div className="flex min-h-[75vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg space-y-6 text-center">
        <div
          className={cn(
            'mx-auto flex size-16 items-center justify-center rounded-2xl',
            meta.badgeBgClass
          )}
        >
          <AppIcon name={meta.icon} className="size-8" />
        </div>

        <div className={cn('text-7xl font-bold tracking-tight sm:text-8xl', meta.toneClass)}>
          {formatLocaleNumber(statusCode, { locale })}
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t(`errors.http.${statusCode}.title`)}
          </h1>
          <p className="mx-auto max-w-md text-muted-foreground">
            {t(`errors.http.${statusCode}.description`)}
          </p>
        </div>

        <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
          {meta.showRetry ? (
            <Button variant="outline" size="lg" onClick={handleRetry}>
              <AppIcon name="refresh" className="me-2 size-4" />
              {t('common.retry')}
            </Button>
          ) : null}

          {meta.signInPrimary ? (
            <Button asChild size="lg">
              <Link href="/signin">{t('auth.signIn')}</Link>
            </Button>
          ) : (
            <Button asChild size="lg">
              <Link href={isAuthenticated ? '/dashboard' : '/signin'}>
                <AppIcon name="home" className="me-2 size-4" />
                {isAuthenticated ? t('errors.backToDashboard') : t('errors.backToSignIn')}
              </Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
