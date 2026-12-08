import { getLocaleDirection, type SupportedLocale } from '@/i18n';

export const fontFamilies = {
  rtl: {
    sans: "'Estedad Variable', system-ui, sans-serif",
    heading: "'Estedad Variable', system-ui, sans-serif",
    mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  },
  ltr: {
    sans: "'SF UI Display', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    heading: "'SF UI Display', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  },
} as const;

export function getFontFamilyForLocale(locale: SupportedLocale): {
  sans: string;
  heading: string;
  mono: string;
} {
  const direction = getLocaleDirection(locale);
  return direction === 'rtl' ? fontFamilies.rtl : fontFamilies.ltr;
}

export function generateFontCSSVariables(): string {
  return `:root {
  --font-sans-ltr: ${fontFamilies.ltr.sans};
  --font-heading-ltr: ${fontFamilies.ltr.heading};
  --font-mono-ltr: ${fontFamilies.ltr.mono};
  --font-sans-rtl: ${fontFamilies.rtl.sans};
  --font-heading-rtl: ${fontFamilies.rtl.heading};
  --font-mono-rtl: ${fontFamilies.rtl.mono};
}`;
}

export function generateDirectionalFontCSS(): string {
  return `:root,
[dir="ltr"] {
  --font-sans: var(--font-sans-ltr);
  --font-heading: var(--font-heading-ltr);
  --font-mono: var(--font-mono-ltr);
}

[dir="rtl"] {
  --font-sans: var(--font-sans-rtl);
  --font-heading: var(--font-heading-rtl);
  --font-mono: var(--font-mono-rtl);
}`;
}