import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { AccountView, generateAccountMetadata } from '@/modules/account';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return generateAccountMetadata(locale);
}

export default async function AccountPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <AccountView />;
}
