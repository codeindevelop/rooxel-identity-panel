import { getTranslations } from 'next-intl/server';
import { PageTransitionSkeleton } from '@/core/loading/Skeletons';

export default async function LocaleLoading() {
  const t = await getTranslations('common');
  return <PageTransitionSkeleton loadingLabel={t('loading')} />;
}
