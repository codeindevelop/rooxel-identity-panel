/**
 * Font definitions for the ROOXEL Identity Panel
 * Centralized font configuration with RTL/LTR support
 */

export interface FontDefinition {
  /** Font family name as used in CSS */
  family: string;
  /** Font weight */
  weight: number;
  /** Font style */
  style: 'normal' | 'italic';
  /** Font display strategy */
  display: 'auto' | 'block' | 'swap' | 'fallback' | 'optional';
  /** Whether this font is variable */
  variable?: boolean;
  /** Local font file paths (for self-hosted fonts) */
  localPaths?: {
    woff2?: string;
    woff?: string;
    otf?: string;
    ttf?: string;
  };
}

/**
 * Estedad Variable Font (RTL - Persian/Arabic)
 * Single variable font file with weight axis (KSHD, wght)
 */
export const estedadFont: FontDefinition = {
  family: 'Estedad Variable',
  weight: 400,
  style: 'normal',
  display: 'swap',
  variable: true,
  localPaths: {
    woff2: '/fonts/estedad/Estedad[KSHD,wght].woff2',
  },
};

/**
 * SF UI Display Font Weights (LTR - Latin scripts)
 * Static font weights for better rendering on Latin scripts
 */
export const sfUiFonts: FontDefinition[] = [
  {
    family: 'SF UI Display',
    weight: 100,
    style: 'normal',
    display: 'swap',
    localPaths: {
      woff2: '/fonts/sf-ui/sf-ui-display-thin.woff2',
      woff: '/fonts/sf-ui/sf-ui-display-thin.woff',
      otf: '/fonts/sf-ui/sf-ui-display-thin.otf',
    },
  },
  {
    family: 'SF UI Display',
    weight: 200,
    style: 'normal',
    display: 'swap',
    localPaths: {
      woff2: '/fonts/sf-ui/sf-ui-display-ultralight.woff2',
      woff: '/fonts/sf-ui/sf-ui-display-ultralight.woff',
      otf: '/fonts/sf-ui/sf-ui-display-ultralight.otf',
    },
  },
  {
    family: 'SF UI Display',
    weight: 300,
    style: 'normal',
    display: 'swap',
    localPaths: {
      woff2: '/fonts/sf-ui/sf-ui-display-light.woff2',
      woff: '/fonts/sf-ui/sf-ui-display-light.woff',
      otf: '/fonts/sf-ui/sf-ui-display-light.otf',
    },
  },
  {
    family: 'SF UI Display',
    weight: 400,
    style: 'normal',
    display: 'swap',
    localPaths: {
      woff2: '/fonts/sf-ui/sf-ui-display-medium.woff2',
      woff: '/fonts/sf-ui/sf-ui-display-medium.woff',
      otf: '/fonts/sf-ui/sf-ui-display-medium.otf',
    },
  },
  {
    family: 'SF UI Display',
    weight: 500,
    style: 'normal',
    display: 'swap',
    localPaths: {
      woff2: '/fonts/sf-ui/sf-ui-display-semibold.woff2',
      woff: '/fonts/sf-ui/sf-ui-display-semibold.woff',
      otf: '/fonts/sf-ui/sf-ui-display-semibold.otf',
    },
  },
  {
    family: 'SF UI Display',
    weight: 600,
    style: 'normal',
    display: 'swap',
    localPaths: {
      woff2: '/fonts/sf-ui/sf-ui-display-bold.woff2',
      woff: '/fonts/sf-ui/sf-ui-display-bold.woff',
      otf: '/fonts/sf-ui/sf-ui-display-bold.otf',
    },
  },
  {
    family: 'SF UI Display',
    weight: 700,
    style: 'normal',
    display: 'swap',
    localPaths: {
      woff2: '/fonts/sf-ui/sf-ui-display-heavy.woff2',
      woff: '/fonts/sf-ui/sf-ui-display-heavy.woff',
      otf: '/fonts/sf-ui/sf-ui-display-heavy.otf',
    },
  },
  {
    family: 'SF UI Display',
    weight: 800,
    style: 'normal',
    display: 'swap',
    localPaths: {
      woff2: '/fonts/sf-ui/sf-ui-display-black.woff2',
      woff: '/fonts/sf-ui/sf-ui-display-black.woff',
      otf: '/fonts/sf-ui/sf-ui-display-black.otf',
    },
  },
];

/**
 * Font families by direction
 * RTL locales use Estedad, LTR locales use SF UI Display
 */
export const fontFamilies = {
  rtl: {
    sans: 'Estedad Variable, system-ui, sans-serif',
    heading: 'Estedad Variable, system-ui, sans-serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  },
  ltr: {
    sans: 'SF UI Display, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif',
    heading: 'SF UI Display, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  },
};

/**
 * Generate CSS @font-face rules for all fonts
 * Used by the FontProvider to inject font declarations
 */
export function generateFontFaceCSS(): string {
  const fonts = [estedadFont, ...sfUiFonts];

  return fonts
    .map((font) => {
      const sources = [];

      if (font.localPaths?.woff2) {
        sources.push(`url(${font.localPaths.woff2}) format('woff2')`);
      }
      if (font.localPaths?.woff) {
        sources.push(`url(${font.localPaths.woff}) format('woff')`);
      }
      if (font.localPaths?.otf) {
        sources.push(`url(${font.localPaths.otf}) format('opentype')`);
      }
      if (font.localPaths?.ttf) {
        sources.push(`url(${font.localPaths.ttf}) format('truetype')`);
      }

      if (sources.length === 0) return '';

      const weight = font.variable ? '100 800' : font.weight.toString();

      return `
@font-face {
  font-family: '${font.family}';
  src: ${sources.join(',\n       ')} font-display: ${font.display};
  font-weight: ${weight};
  font-style: ${font.style};
  font-display: ${font.display};
}
`;
    })
    .join('\n');
}

/**
 * Generate CSS custom properties for font families by direction
 * These are injected into :root and [dir="rtl"] selectors
 */
export function generateFontCSSVariables(): string {
  return `
  /* LTR (default) font families */
  --font-sans-ltr: ${fontFamilies.ltr.sans};
  --font-heading-ltr: ${fontFamilies.ltr.heading};
  --font-mono-ltr: ${fontFamilies.ltr.mono};

  /* RTL font families */
  --font-sans-rtl: ${fontFamilies.rtl.sans};
  --font-heading-rtl: ${fontFamilies.rtl.heading};
  --font-mono-rtl: ${fontFamilies.rtl.mono};
`;
}

/**
 * Generate direction-aware font CSS
 * Applied via [dir="ltr"] and [dir="rtl"] attribute selectors
 */
export function generateDirectionalFontCSS(): string {
  return `
  /* Default LTR fonts */
  :root {
    --font-sans: var(--font-sans-ltr);
    --font-heading: var(--font-heading-ltr);
    --font-mono: var(--font-mono-ltr);
  }

  /* RTL fonts - applied when html[dir="rtl"] */
  [dir="rtl"] {
    --font-sans: var(--font-sans-rtl);
    --font-heading: var(--font-heading-rtl);
    --font-mono: var(--font-mono-rtl);
  }
`;
}