import type { ReactNode } from 'react';
import { hasLocale } from 'next-intl';
import { auth } from '@/auth';
import { DEFAULT_LOCALE, routing, type AppLocale } from '@/i18n';
import { redirect } from '@/i18n/navigation';
import { MainLayout } from '@/layouts/main/MainLayout';

export default async function PanelLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale: AppLocale = hasLocale(routing.locales, locale)
    ? (locale as AppLocale)
    : DEFAULT_LOCALE;
  const session = await auth();
  const isAuthenticated = Boolean(session?.user && session.error !== 'RefreshTokenExpired');

  if (!isAuthenticated) {
    redirect({ href: '/signin', locale: safeLocale });
  }

  return <MainLayout>{children}</MainLayout>;
}
