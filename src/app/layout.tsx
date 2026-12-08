import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@/core/assets/css/index.css';
import { AppProviders } from '@/providers';
import { AuthSessionSync } from '@/modules/auth/providers/AuthSessionSync';

export const metadata: Metadata = {
  title: 'ROOXEL Identity Panel',
  description:
    'ROOXEL Identity Panel — centralized authentication, profile, security, sessions, and workspace preferences.',
  icons: {
    icon: '/favicon.svg',
  },
  openGraph: {
    title: 'ROOXEL Identity Panel',
    description:
      'ROOXEL Identity Panel — centralized authentication, profile, security, sessions, and workspace preferences.',
    type: 'website',
  },
};

const PRE_HYDRATION_SCRIPT = `
(function() {
  try {
    var root = document.documentElement;
    var uiRaw = localStorage.getItem('rooxel-ui');
    var theme = 'system';
    var reducedMotion = false;
    if (uiRaw) {
      var parsed = JSON.parse(uiRaw);
      var state = parsed && parsed.state ? parsed.state : parsed;
      if (state && typeof state.theme === 'string') theme = state.theme;
      if (state && typeof state.reducedMotion === 'boolean') reducedMotion = state.reducedMotion;
    }
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var isDark = theme === 'dark' || (theme === 'system' && prefersDark);
    root.classList.toggle('dark', isDark);
    root.style.colorScheme = isDark ? 'dark' : 'light';

    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    root.classList.toggle('reduced-motion', Boolean(reducedMotion || prefersReduced));

    var supported = ['fa','en','de','fr','es','ar','ru','zh','ja','ko','hi','tr','az','ku','pt'];
    var rtl = ['fa','ar','ku'];
    var storedLocale = localStorage.getItem('rooxel-locale');
    if (storedLocale && supported.indexOf(storedLocale) !== -1) {
      root.lang = storedLocale;
      root.dir = rtl.indexOf(storedLocale) !== -1 ? 'rtl' : 'ltr';
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <head>
        <script
          id="rooxel-prehydration"
          dangerouslySetInnerHTML={{ __html: PRE_HYDRATION_SCRIPT }}
        />
      </head>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <AppProviders>
          <AuthSessionSync>{children}</AuthSessionSync>
        </AppProviders>
      </body>
    </html>
  );
}
