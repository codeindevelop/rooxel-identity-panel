import { Suspense } from 'react';
import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { AuthFormSkeleton } from '@/core/loading/Skeletons';
import { SignInView, generateSignInMetadata } from '@/modules/auth';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return generateSignInMetadata(locale);
}

export default async function SignInPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <Suspense fallback={<AuthFormSkeleton />}>
      <SignInView />
    </Suspense>
  );
}
