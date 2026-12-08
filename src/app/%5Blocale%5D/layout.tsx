import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { hasLocale } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { auth } from '@/auth';
import { appName } from '@/config/env';
import { isMainApiServerConfigured } from '@/config/server-env';
import { fontVariablesClassName } from '@/core/fonts';
import {
  buildIdentityPortalJsonLd,
  buildLocalizedPageMetadata,
  generateMetadataIcons,
} from '@/core/seo/metadata';
import { getThemePrehydrationScript } from '@/core/theme';
import { getLocaleDirection, LOCALES, routing, type AppLocale } from '@/i18n';
import { AuthSessionSync } from '@/modules/auth/providers/AuthSessionSync';
import { AppProviders } from '@/providers';

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#398BFE' },
    { media: '(prefers-color-scheme: dark)', color: '#0E0E10' },
  ],
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const base = await buildLocalizedPageMetadata({
    locale,
    pathname: '/signin',
    titleKey: 'siteTitle',
    descriptionKey: 'siteDescription',
  });

  return {
    ...base,
    applicationName: appName,
    icons: generateMetadataIcons(),
    manifest: '/manifest.webmanifest',
    appleWebApp: {
      capable: true,
      title: appName,
      statusBarStyle: 'default',
    },
  };
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const safeLocale = locale as AppLocale;
  setRequestLocale(safeLocale);

  const [messages, session] = await Promise.all([getMessages(), auth()]);
  const apiConfigured = isMainApiServerConfigured();
  const direction = getLocaleDirection(safeLocale);

  return (
    <html
      lang={safeLocale}
      dir={direction}
      className={fontVariablesClassName}
      data-theme-mode="light"
      data-accent="blue"
      suppressHydrationWarning
    >
      <head>
        <script
          id="rooxel-prehydration"
          dangerouslySetInnerHTML={{ __html: getThemePrehydrationScript() }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(buildIdentityPortalJsonLd(safeLocale)),
          }}
        />
      </head>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <AppProviders
          locale={safeLocale}
          messages={messages}
          session={session}
          initialApiConfigured={apiConfigured}
        >
          <AuthSessionSync>{children}</AuthSessionSync>
        </AppProviders>
      </body>
    </html>
  );
}
