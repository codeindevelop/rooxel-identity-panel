import type { MetadataRoute } from 'next';
import { DEFAULT_LOCALE } from '@/i18n';
import { getLocalizedHref } from '@/routes/classification';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'ROOXEL Identity Panel',
    short_name: 'ROOXEL',
    description:
      'پنل متمرکز احراز هویت، مدیریت پروفایل، امنیت، نشست‌های فعال و تنظیمات روکسل.',
    start_url: getLocalizedHref('/signin', DEFAULT_LOCALE),
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    lang: 'fa',
    dir: 'rtl',
    theme_color: '#398BFE',
    background_color: '#FFFFFF',
    categories: ['security', 'utilities', 'productivity'],
    icons: [
      {
        src: '/pwa-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-maskable-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/favicon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
