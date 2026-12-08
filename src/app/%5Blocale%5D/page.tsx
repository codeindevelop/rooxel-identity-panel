import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { auth } from '@/auth';
import { DEFAULT_LOCALE, routing, type AppLocale } from '@/i18n';
import { redirect } from '@/i18n/navigation';

export default async function LocaleIndexPage({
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

  redirect({
    href: isAuthenticated ? '/dashboard' : '/signin',
    locale: safeLocale,
  });
}
