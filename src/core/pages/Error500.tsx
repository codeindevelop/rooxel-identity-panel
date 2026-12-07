'use client';

import * as React from 'react';
import { Link } from 'react-router';
import { Button } from '@/core/ui/button';
import { useTranslation } from 'react-i18next';
import { HomeIcon } from '@solar-icons/react/line-duotone/home';
import { RefreshIcon } from '@solar-icons/react/line-duotone/refresh';
import { DangerIcon } from '@solar-icons/react/line-duotone/danger';

export function Error500() {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="text-center space-y-6">
        <div className="text-9xl font-bold text-destructive/50">500</div>
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">{t('errors.serverError')}</h1>
          <p className="text-muted-foreground max-w-md mx-auto">
            Something went wrong on our end. Our team has been notified and we're working to fix it.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button variant="outline" size="lg" onClick={() => window.location.reload()}>
            <RefreshIcon className="mr-2 h-4 w-4" />
            {t('common.retry')}
          </Button>
          <Button asChild size="lg">
            <Link to="/dashboard">
              <HomeIcon className="mr-2 h-4 w-4" />
              {t('common.back')} to Dashboard
            </Link>
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          <DangerIcon className="inline h-4 w-4 mr-1" />
          If this persists, please{' '}
          <Button variant="ghost" size="sm" asChild>
            <Link to="/contact">Contact Support</Link>
          </Button>
        </p>
      </div>
    </div>
  );
}