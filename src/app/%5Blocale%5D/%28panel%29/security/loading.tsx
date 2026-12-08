import { getTranslations } from 'next-intl/server';
import { SecuritySkeleton } from '@/core/loading/Skeletons';

export default async function SecurityLoading() {
  const t = await getTranslations('common');
  return <SecuritySkeleton loadingLabel={t('loading')} />;
}
