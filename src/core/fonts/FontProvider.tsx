'use client';

import * as React from 'react';
import { generateFontFaceCSS, generateFontCSSVariables, generateDirectionalFontCSS } from './fonts';
import { getLocaleDirection } from '@/i18n';
import type { SupportedLocale } from '@/i18n';

/**
 * FontProvider - Centralized font management for ROOXEL Identity Panel
 * 
 * Features:
 * - Self-hosted Estedad Variable font for RTL (Persian/Arabic/Kurdish)
 * - Self-hosted SF UI Display static weights for LTR (Latin and other scripts)
 * - Automatic font switching based on locale direction
 * - CSS custom properties for Tailwind integration
 * - Font preloading for performance
 * - No external font CDN dependencies
 */
interface FontProviderProps {
  children: React.ReactNode;
  /** Initial locale to use for font selection */
  initialLocale?: SupportedLocale;
}

export function FontProvider({ children, initialLocale = 'en' }: FontProviderProps) {
  const [currentLocale, setCurrentLocale] = React.useState<SupportedLocale>(initialLocale);
  const [fontsLoaded, setFontsLoaded] = React.useState(false);

  // Listen for locale changes from i18n
  React.useEffect(() => {
    // We'll sync with i18n via a custom event or context
    const handleLocaleChange = (event: CustomEvent<SupportedLocale>) => {
      setCurrentLocale(event.detail);
    };

    window.addEventListener('rooxel:locale-change', handleLocaleChange as EventListener);
    return () => window.removeEventListener('rooxel:locale-change', handleLocaleChange as EventListener);
  }, []);

  // Preload font files on mount
  React.useEffect(() => {
    const preloadFonts = async () => {
      const fontFiles = [
        '/fonts/estedad/Estedad[KSHD,wght].woff2',
        '/fonts/sf-ui/sf-ui-display-thin.woff2',
        '/fonts/sf-ui/sf-ui-display-ultralight.woff2',
        '/fonts/sf-ui/sf-ui-display-light.woff2',
        '/fonts/sf-ui/sf-ui-display-medium.woff2',
        '/fonts/sf-ui/sf-ui-display-semibold.woff2',
        '/fonts/sf-ui/sf-ui-display-bold.woff2',
        '/fonts/sf-ui/sf-ui-display-heavy.woff2',
        '/fonts/sf-ui/sf-ui-display-black.woff2',
      ];

      try {
        await Promise.all(
          fontFiles.map((href) =>
            fetch(href, { method: 'HEAD', cache: 'force-cache' }).catch(() => null)
          )
        );
        setFontsLoaded(true);
      } catch {
        setFontsLoaded(true); // Continue anyway
      }
    };

    preloadFonts();
  }, []);

  // Generate the complete font CSS
  const fontCSS = React.useMemo(() => {
    return `
${generateFontFaceCSS()}
${generateFontCSSVariables()}
${generateDirectionalFontCSS()}
    `;
  }, []);

  // Inject font CSS into document
  React.useEffect(() => {
    const styleId = 'rooxel-fonts';
    let styleElement = document.getElementById(styleId) as HTMLStyleElement;

    if (!styleElement) {
      styleElement = document.createElement('style');
      styleElement.id = styleId;
      styleElement.type = 'text/css';
      document.head.appendChild(styleElement);
    }

    styleElement.textContent = fontCSS;
    document.documentElement.classList.add('fonts-loaded');

    return () => {
      document.documentElement.classList.remove('fonts-loaded');
    };
  }, [fontCSS]);

  // Apply direction to document on locale change
  React.useEffect(() => {
    const direction = getLocaleDirection(currentLocale);
    document.documentElement.dir = direction;
    document.documentElement.lang = currentLocale;
  }, [currentLocale]);

  // Expose locale setter for external use
  React.useEffect(() => {
    (window as any).__rooxelFonts = {
      setLocale: setCurrentLocale,
      getCurrentLocale: () => currentLocale,
      isLoaded: fontsLoaded,
    };
  }, [currentLocale, fontsLoaded]);

  // Render preload links for critical fonts
  const preloadLinks = React.useMemo(() => {
    const criticalFonts = [
      { href: '/fonts/estedad/Estedad[KSHD,wght].woff2', as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' as const },
      { href: '/fonts/sf-ui/sf-ui-display-medium.woff2', as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' as const },
      { href: '/fonts/sf-ui/sf-ui-display-bold.woff2', as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' as const },
    ];

    return criticalFonts.map((font, index) => (
      <link
        key={index}
        rel="preload"
        href={font.href}
        as={font.as}
        type={font.type}
        crossOrigin={font.crossOrigin}
      />
    ));
  }, []);

  return (
    <>
      {preloadLinks}
      <style id="rooxel-fonts-runtime" dangerouslySetInnerHTML={{ __html: fontCSS }} />
      {children}
    </>
  );
}

/**
 * Hook to access font provider state
 */
export function useFonts() {
  const fonts = (window as any).__rooxelFonts;
  return {
    currentLocale: fonts?.getCurrentLocale?.() || 'en',
    setLocale: fonts?.setLocale || (() => {}),
    isLoaded: fonts?.isLoaded || false,
  };
}

/**
 * Get the appropriate font family for a given locale
 */
export function getFontFamilyForLocale(locale: SupportedLocale): { sans: string; heading: string; mono: string } {
  const direction = getLocaleDirection(locale);
  if (direction === 'rtl') {
    return {
      sans: 'Estedad Variable, system-ui, sans-serif',
      heading: 'Estedad Variable, system-ui, sans-serif',
      mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
    };
  }
  return {
    sans: 'SF UI Display, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif',
    heading: 'SF UI Display, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  };
}