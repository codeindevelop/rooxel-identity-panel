import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { isMainApiServerConfigured } from '@/config/server-env';
import { DashboardSkeleton } from '@/core/loading/Skeletons';
import { DashboardView, generateDashboardMetadata, getActivityAction } from '@/modules/dashboard';
import { getSessionsAction } from '@/modules/sessions';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return generateDashboardMetadata(locale);
}

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  let initialSessions;
  let initialActivity;

  if (isMainApiServerConfigured()) {
    const [sessionsResult, activityResult] = await Promise.all([
      getSessionsAction(),
      getActivityAction({ page: 1, limit: 10 }),
    ]);
    if (sessionsResult.ok) {
      initialSessions = sessionsResult.data;
    }
    if (activityResult.ok) {
      initialActivity = activityResult.data;
    }
  }

  return (
    <DashboardView
      initialSessions={initialSessions}
      initialActivity={initialActivity}
    />
  );
}

export async function LoadingFallback() {
  const t = await getTranslations('common');
  return <DashboardSkeleton loadingLabel={t('loading')} />;
}
