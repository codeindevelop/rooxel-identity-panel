import type { Metadata } from 'next';
import { buildLocalizedPageMetadata } from '@/core/seo/metadata';

export async function generateSettingsMetadata(locale: string): Promise<Metadata> {
  return buildLocalizedPageMetadata({
    locale,
    pathname: '/settings',
    titleKey: 'settingsTitle',
    descriptionKey: 'settingsDescription',
    noIndex: true,
  });
}
