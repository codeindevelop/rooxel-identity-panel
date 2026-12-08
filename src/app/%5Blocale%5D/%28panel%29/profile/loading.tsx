import { getTranslations } from 'next-intl/server';
import { ProfileSkeleton } from '@/core/loading/Skeletons';

export default async function ProfileLoading() {
  const t = await getTranslations('common');
  return <ProfileSkeleton loadingLabel={t('loading')} />;
}
