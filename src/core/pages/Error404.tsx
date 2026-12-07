'use client';

import * as React from 'react';
import { Link } from 'react-router';
import { Button } from '@/core/ui/button';
import { useTranslation } from 'react-i18next';
import { HomeIcon } from '@solar-icons/react/line-duotone/home';
import { SearchIcon } from '@solar-icons/react/line-duotone/search';
import { RefreshIcon } from '@solar-icons/react/line-duotone/refresh';

export function Error404() {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="text-center space-y-6">
        <div className="text-9xl font-bold text-muted-foreground/50">404</div>
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">{t('errors.notFound')}</h1>
          <p className="text-muted-foreground max-w-md mx-auto">
            {t('errors.notFound')} The page you're looking for doesn't exist or has been moved.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button asChild size="lg">
            <Link to="/dashboard">
              <HomeIcon className="mr-2 h-4 w-4" />
              {t('common.back')} to Dashboard
            </Link>
          </Button>
          <Button variant="outline" asChild size="lg">
            <Link to="/">
              <SearchIcon className="mr-2 h-4 w-4" />
              Go Home
            </Link>
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          Think this is a mistake?{' '}
          <Button variant="ghost" size="sm" asChild>
            <Link to="/contact">
              <RefreshIcon className="mr-1 h-3 w-3" />
              Contact Support
            </Link>
          </Button>
        </p>
      </div>
    </div>
  );
}