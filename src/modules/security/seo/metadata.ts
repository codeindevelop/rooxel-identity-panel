import type { Metadata } from 'next';
import { buildLocalizedPageMetadata } from '@/core/seo/metadata';

export async function generateSecurityMetadata(locale: string): Promise<Metadata> {
  return buildLocalizedPageMetadata({
    locale,
    pathname: '/security',
    titleKey: 'securityTitle',
    descriptionKey: 'securityDescription',
    noIndex: true,
  });
}
