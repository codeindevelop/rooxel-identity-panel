import { Suspense } from 'react';
import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { AuthFormSkeleton } from '@/core/loading/Skeletons';
import { buildLocalizedPageMetadata } from '@/core/seo/metadata';
import { OAuthCallbackView } from '@/modules/auth';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return buildLocalizedPageMetadata({
    locale,
    pathname: '/auth/oauth/callback',
    titleKey: 'signInTitle',
    descriptionKey: 'signInDescription',
    noIndex: true,
  });
}

export default async function OAuthCallbackPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <Suspense fallback={<AuthFormSkeleton />}>
      <OAuthCallbackView />
    </Suspense>
  );
}
