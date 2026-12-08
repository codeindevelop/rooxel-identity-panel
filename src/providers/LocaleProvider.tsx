'use client';

import * as React from 'react';
import { useTranslation } from 'react-i18next';
import {
  DEFAULT_LOCALE,
  LOCALE_STORAGE_KEY,
  getLocaleDirection,
  isSupportedLocale,
  type SupportedLocale,
} from '@/i18n';
import { useAuthStore } from '@/store';

interface LocaleProviderProps {
  children: React.ReactNode;
}

export function LocaleProvider({ children }: LocaleProviderProps) {
  const { i18n } = useTranslation();
  const userLocale = useAuthStore((state) => state.user?.locale);
  const hasHydratedStoredLocaleRef = React.useRef(false);
  const previousUserLocaleRef = React.useRef<string | undefined>(undefined);

  React.useEffect(() => {
    if (hasHydratedStoredLocaleRef.current) return;
    hasHydratedStoredLocaleRef.current = true;

    try {
      const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (isSupportedLocale(stored) && i18n.language !== stored) {
        void i18n.changeLanguage(stored);
      }
    } catch {
      // Ignore storage access errors in restricted browser contexts.
    }
  }, [i18n]);

  React.useEffect(() => {
    const prevUserLocale = previousUserLocaleRef.current;
    previousUserLocaleRef.current = userLocale;

    if (!isSupportedLocale(userLocale)) return;

    let hasExplicitStoredLocale: boolean;
    try {
      hasExplicitStoredLocale = isSupportedLocale(
        window.localStorage.getItem(LOCALE_STORAGE_KEY)
      );
    } catch {
      hasExplicitStoredLocale = false;
    }

    const userLocaleChanged =
      prevUserLocale !== undefined && prevUserLocale !== userLocale;

    if ((!hasExplicitStoredLocale || userLocaleChanged) && i18n.language !== userLocale) {
      void i18n.changeLanguage(userLocale);
    }
  }, [userLocale, i18n]);

  const activeLocale: SupportedLocale = isSupportedLocale(i18n.language)
    ? i18n.language
    : DEFAULT_LOCALE;

  React.useEffect(() => {
    const direction = getLocaleDirection(activeLocale);
    document.documentElement.dir = direction;
    document.documentElement.lang = activeLocale;
    window.dispatchEvent(
      new CustomEvent<SupportedLocale>('rooxel:locale-change', {
        detail: activeLocale,
      })
    );
  }, [activeLocale]);

  return <>{children}</>;
}
