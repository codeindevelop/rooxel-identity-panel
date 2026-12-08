import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { isMainApiServerConfigured } from '@/config/server-env';
import { ProfileView, generateProfileMetadata } from '@/modules/profile';
import { getProfileAction } from '@/modules/profile/actions/profile.actions';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return generateProfileMetadata(locale);
}

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  let initialUser;
  if (isMainApiServerConfigured()) {
    const profileResult = await getProfileAction();
    if (profileResult.ok) {
      initialUser = profileResult.data;
    }
  }

  return <ProfileView initialUser={initialUser} />;
}
