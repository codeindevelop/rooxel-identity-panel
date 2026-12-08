import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { ComingSoon } from '@/core/pages/ComingSoon';
import { buildLocalizedPageMetadata } from '@/core/seo/metadata';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return buildLocalizedPageMetadata({
    locale,
    pathname: '/activity',
    titleKey: 'activityTitle',
    descriptionKey: 'activityDescription',
    noIndex: true,
  });
}

export default async function ActivityPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <ComingSoon titleKey="navigation.activity" />;
}
