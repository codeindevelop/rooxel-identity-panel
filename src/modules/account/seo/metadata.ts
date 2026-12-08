import type { Metadata } from 'next';
import { buildLocalizedPageMetadata } from '@/core/seo/metadata';

export async function generateAccountMetadata(locale: string): Promise<Metadata> {
  return buildLocalizedPageMetadata({
    locale,
    pathname: '/account',
    titleKey: 'accountTitle',
    descriptionKey: 'accountDescription',
    noIndex: true,
  });
}
