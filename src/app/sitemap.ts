import type { MetadataRoute } from 'next';
import { siteUrl } from '@/config/env';
import { buildHreflangAlternates } from '@/core/seo/metadata';
import { DEFAULT_LOCALE, SUPPORTED_LOCALES, type CanonicalPathname } from '@/i18n';
import { getLocalizedHref } from '@/routes/classification';

const PUBLIC_INDEXABLE_PATHS: readonly CanonicalPathname[] = [
  '/signin',
  '/signup',
  '/forgot-password',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const path of PUBLIC_INDEXABLE_PATHS) {
    const languages = buildHreflangAlternates(path);

    for (const locale of SUPPORTED_LOCALES) {
      entries.push({
        url: `${siteUrl}${getLocalizedHref(path, locale.code)}`,
        lastModified,
        changeFrequency: 'weekly',
        priority: locale.code === DEFAULT_LOCALE && path === '/signin' ? 1.0 : 0.8,
        alternates: {
          languages,
        },
      });
    }
  }

  return entries;
}
