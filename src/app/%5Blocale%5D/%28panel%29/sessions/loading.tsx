import { getTranslations } from 'next-intl/server';
import { SessionsSkeleton } from '@/core/loading/Skeletons';

export default async function SessionsLoading() {
  const t = await getTranslations('common');
  return <SessionsSkeleton loadingLabel={t('loading')} />;
}
