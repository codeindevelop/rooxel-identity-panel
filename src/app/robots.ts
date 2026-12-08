import type { MetadataRoute } from 'next';
import { siteUrl } from '@/config/env';
import { LOCALES } from '@/i18n';
import { getLocalizedHref } from '@/routes/classification';

const PRIVATE_CANONICAL_PATHS = [
  '/dashboard',
  '/profile',
  '/account',
  '/security',
  '/sessions',
  '/settings',
  '/notifications',
  '/activity',
  '/devices',
  '/api-keys',
  '/team',
  '/mfa-setup',
  '/verify-email',
  '/reset-password',
  '/auth/oauth/callback',
] as const;

export default function robots(): MetadataRoute.Robots {
  const disallowSet = new Set<string>(['/api/']);

  for (const locale of LOCALES) {
    for (const path of PRIVATE_CANONICAL_PATHS) {
      disallowSet.add(getLocalizedHref(path, locale));
    }
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: Array.from(disallowSet),
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
