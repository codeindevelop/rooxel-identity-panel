import { Suspense } from 'react';
import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { AuthFormSkeleton } from '@/core/loading/Skeletons';
import { VerifyEmailView, generateVerifyEmailMetadata } from '@/modules/auth';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return generateVerifyEmailMetadata(locale);
}

export default async function VerifyEmailPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <Suspense fallback={<AuthFormSkeleton />}>
      <VerifyEmailView />
    </Suspense>
  );
}
