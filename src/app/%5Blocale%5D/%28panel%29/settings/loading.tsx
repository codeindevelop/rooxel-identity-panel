import { getTranslations } from 'next-intl/server';
import { SettingsSkeleton } from '@/core/loading/Skeletons';

export default async function SettingsLoading() {
  const t = await getTranslations('common');
  return <SettingsSkeleton loadingLabel={t('loading')} />;
}
