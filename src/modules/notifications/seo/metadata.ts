import type { Metadata } from 'next';
import { buildLocalizedPageMetadata } from '@/core/seo/metadata';

export async function generateNotificationsMetadata(locale: string): Promise<Metadata> {
  return buildLocalizedPageMetadata({
    locale,
    pathname: '/notifications',
    titleKey: 'notificationsTitle',
    descriptionKey: 'notificationsDescription',
    noIndex: true,
  });
}
