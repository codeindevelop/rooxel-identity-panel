import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { isMainApiServerConfigured } from '@/config/server-env';
import { SessionsView, generateSessionsMetadata, getSessionsAction } from '@/modules/sessions';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return generateSessionsMetadata(locale);
}

export default async function SessionsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  let initialSessions;
  if (isMainApiServerConfigured()) {
    const result = await getSessionsAction();
    if (result.ok) {
      initialSessions = result.data;
    }
  }

  return <SessionsView initialSessions={initialSessions} />;
}
