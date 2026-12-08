import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { NotificationsView, generateNotificationsMetadata } from '@/modules/notifications';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return generateNotificationsMetadata(locale);
}

export default async function NotificationsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <NotificationsView />;
}
