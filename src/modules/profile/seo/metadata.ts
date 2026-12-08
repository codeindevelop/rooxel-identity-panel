import type { Metadata } from 'next';
import { buildLocalizedPageMetadata } from '@/core/seo/metadata';

export async function generateProfileMetadata(locale: string): Promise<Metadata> {
  return buildLocalizedPageMetadata({
    locale,
    pathname: '/profile',
    titleKey: 'profileTitle',
    descriptionKey: 'profileDescription',
    noIndex: true,
  });
}
