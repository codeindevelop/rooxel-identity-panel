import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { SettingsView, generateSettingsMetadata } from '@/modules/settings';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return generateSettingsMetadata(locale);
}

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <SettingsView />;
}
