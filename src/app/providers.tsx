'use client';

import * as React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { TooltipProvider } from '@/core/ui/tooltip';
import { queryClient } from '@/lib/query-client';
import { useAuthStore } from '@/store';
import { useEffect } from 'react';
import i18n from '@/i18n';
import { supportedLocales, getLocaleDirection } from '@/i18n';

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  const { isAuthenticated, user, accessToken } = useAuthStore();

  useEffect(() => {
    if (user?.locale && i18n.language !== user.locale) {
      i18n.changeLanguage(user.locale);
    }
  }, [user?.locale]);

  useEffect(() => {
    const locale = i18n.language;
    const direction = getLocaleDirection(locale as any);
    document.documentElement.dir = direction;
    document.documentElement.lang = locale;
  }, [i18n.language]);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            classNames: {
              toast: 'bg-background text-foreground border border-border',
              description: 'text-muted-foreground',
              actionButton: 'bg-primary text-primary-foreground',
              cancelButton: 'bg-secondary text-secondary-foreground',
            },
          }}
        />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export function LocaleProvider({ children }: ProvidersProps) {
  return (
    <select
      value={i18n.language}
      onChange={(e) => i18n.changeLanguage(e.target.value)}
      className="hidden"
      aria-label="Language selector"
    >
      {supportedLocales.map((locale) => (
        <option key={locale.code} value={locale.code}>
          {locale.nativeName}
        </option>
      ))}
    </select>
  );
}