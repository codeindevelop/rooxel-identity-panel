import type { Metadata } from 'next';
import { buildLocalizedPageMetadata } from '@/core/seo/metadata';

export async function generateDashboardMetadata(locale: string): Promise<Metadata> {
  return buildLocalizedPageMetadata({
    locale,
    pathname: '/dashboard',
    titleKey: 'dashboardTitle',
    descriptionKey: 'dashboardDescription',
    noIndex: true,
  });
}
