import { getTranslations } from 'next-intl/server';
import { NotificationsSkeleton } from '@/core/loading/Skeletons';

export default async function NotificationsLoading() {
  const t = await getTranslations('common');
  return <NotificationsSkeleton loadingLabel={t('loading')} />;
}
