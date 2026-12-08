import { getTranslations } from 'next-intl/server';
import { AccountSkeleton } from '@/core/loading/Skeletons';

export default async function AccountLoading() {
  const t = await getTranslations('common');
  return <AccountSkeleton loadingLabel={t('loading')} />;
}
