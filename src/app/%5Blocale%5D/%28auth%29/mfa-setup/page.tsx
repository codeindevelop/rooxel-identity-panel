import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { auth } from '@/auth';
import { DEFAULT_LOCALE, routing, type AppLocale } from '@/i18n';
import { redirect } from '@/i18n/navigation';
import { MFASetupView, generateMfaSetupMetadata } from '@/modules/auth';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return generateMfaSetupMetadata(locale);
}

export default async function MfaSetupPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale: AppLocale = hasLocale(routing.locales, locale)
    ? (locale as AppLocale)
    : DEFAULT_LOCALE;
  setRequestLocale(safeLocale);

  const session = await auth();
  const isAuthenticated = Boolean(session?.user && session.error !== 'RefreshTokenExpired');
  if (!isAuthenticated) {
    redirect({ href: '/signin', locale: safeLocale });
  }

  return <MFASetupView />;
}
