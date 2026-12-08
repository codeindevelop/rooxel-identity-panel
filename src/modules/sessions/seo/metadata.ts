import type { Metadata } from 'next';
import { buildLocalizedPageMetadata } from '@/core/seo/metadata';

export async function generateSessionsMetadata(locale: string): Promise<Metadata> {
  return buildLocalizedPageMetadata({
    locale,
    pathname: '/sessions',
    titleKey: 'sessionsTitle',
    descriptionKey: 'sessionsDescription',
    noIndex: true,
  });
}
