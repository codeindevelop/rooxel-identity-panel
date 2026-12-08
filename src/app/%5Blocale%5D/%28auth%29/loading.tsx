import { getTranslations } from 'next-intl/server';
import { AuthFormSkeleton } from '@/core/loading/Skeletons';

export default async function AuthLoading() {
  const t = await getTranslations('common');
  return <AuthFormSkeleton loadingLabel={t('loading')} />;
}
