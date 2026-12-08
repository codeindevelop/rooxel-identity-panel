import { getTranslations } from 'next-intl/server';
import { DashboardSkeleton } from '@/core/loading/Skeletons';

export default async function DashboardLoading() {
  const t = await getTranslations('common');
  return <DashboardSkeleton loadingLabel={t('loading')} />;
}
