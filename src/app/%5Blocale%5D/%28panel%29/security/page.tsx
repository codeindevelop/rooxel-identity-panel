import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { SecurityView, generateSecurityMetadata } from '@/modules/security';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return generateSecurityMetadata(locale);
}

export default async function SecurityPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <SecurityView />;
}
