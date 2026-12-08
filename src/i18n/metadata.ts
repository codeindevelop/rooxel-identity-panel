export const LOCALES = [
  'fa',
  'en',
  'de',
  'fr',
  'es',
  'ar',
  'ru',
  'zh',
  'ja',
  'ko',
  'hi',
  'tr',
  'az',
  'az-IR',
  'ku',
  'pt',
] as const;

export type AppLocale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: AppLocale = 'fa';
export const LOCALE_COOKIE_NAME = 'NEXT_LOCALE';
export const LOCALE_STORAGE_KEY = 'rooxel-locale';

export interface LocaleDescriptor {
  readonly code: AppLocale;
  readonly name: string;
  readonly nativeName: string;
  readonly script: string;
  readonly rtl: boolean;
  readonly intlLocale: string;
  readonly hreflang: string;
}

export const SUPPORTED_LOCALES: readonly LocaleDescriptor[] = [
  {
    code: 'fa',
    name: 'Persian',
    nativeName: 'فارسی',
    script: 'Persian-Arabic',
    rtl: true,
    intlLocale: 'fa-IR',
    hreflang: 'fa-IR',
  },
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    script: 'Latin',
    rtl: false,
    intlLocale: 'en-US',
    hreflang: 'en',
  },
  {
    code: 'de',
    name: 'German',
    nativeName: 'Deutsch',
    script: 'Latin',
    rtl: false,
    intlLocale: 'de-DE',
    hreflang: 'de',
  },
  {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    script: 'Latin',
    rtl: false,
    intlLocale: 'fr-FR',
    hreflang: 'fr',
  },
  {
    code: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    script: 'Latin',
    rtl: false,
    intlLocale: 'es-ES',
    hreflang: 'es',
  },
  {
    code: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
    script: 'Arabic',
    rtl: true,
    intlLocale: 'ar-SA',
    hreflang: 'ar',
  },
  {
    code: 'ru',
    name: 'Russian',
    nativeName: 'Русский',
    script: 'Cyrillic',
    rtl: false,
    intlLocale: 'ru-RU',
    hreflang: 'ru',
  },
  {
    code: 'zh',
    name: 'Chinese',
    nativeName: '中文',
    script: 'Chinese',
    rtl: false,
    intlLocale: 'zh-CN',
    hreflang: 'zh',
  },
  {
    code: 'ja',
    name: 'Japanese',
    nativeName: '日本語',
    script: 'Japanese',
    rtl: false,
    intlLocale: 'ja-JP',
    hreflang: 'ja',
  },
  {
    code: 'ko',
    name: 'Korean',
    nativeName: '한국어',
    script: 'Korean',
    rtl: false,
    intlLocale: 'ko-KR',
    hreflang: 'ko',
  },
  {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    script: 'Devanagari',
    rtl: false,
    intlLocale: 'hi-IN',
    hreflang: 'hi',
  },
  {
    code: 'tr',
    name: 'Turkish',
    nativeName: 'Türkçe',
    script: 'Latin',
    rtl: false,
    intlLocale: 'tr-TR',
    hreflang: 'tr',
  },
  {
    code: 'az',
    name: 'Azerbaijani (Latin)',
    nativeName: 'Azərbaycan dili',
    script: 'Latin',
    rtl: false,
    intlLocale: 'az-Latn-AZ',
    hreflang: 'az',
  },
  {
    code: 'az-IR',
    name: 'Azerbaijani (Iran)',
    nativeName: 'آذربایجان تورکجه‌سی',
    script: 'Persian-Arabic',
    rtl: true,
    intlLocale: 'az-Arab-IR',
    hreflang: 'az-IR',
  },
  {
    code: 'ku',
    name: 'Kurdish (Sorani)',
    nativeName: 'کوردی',
    script: 'Persian-Arabic',
    rtl: true,
    intlLocale: 'ckb-IR',
    hreflang: 'ku',
  },
  {
    code: 'pt',
    name: 'Portuguese',
    nativeName: 'Português',
    script: 'Latin',
    rtl: false,
    intlLocale: 'pt-PT',
    hreflang: 'pt',
  },
] as const;

export const RTL_LOCALES: readonly AppLocale[] = ['fa', 'ar', 'az-IR', 'ku'] as const;

export function isSupportedLocale(value: string | null | undefined): value is AppLocale {
  return Boolean(value && LOCALES.includes(value as AppLocale));
}

export function isRtlLocale(locale: string | null | undefined): boolean {
  return Boolean(locale && RTL_LOCALES.includes(locale as AppLocale));
}

export function getLocaleDirection(locale: string | null | undefined): 'rtl' | 'ltr' {
  return isRtlLocale(locale) ? 'rtl' : 'ltr';
}

export function usesEstedadFont(locale: string | null | undefined): boolean {
  return isRtlLocale(locale);
}

export function getLocaleDescriptor(locale: string | null | undefined): LocaleDescriptor {
  return (
    SUPPORTED_LOCALES.find((item) => item.code === locale) ??
    SUPPORTED_LOCALES[0]
  );
}

export function getLocaleName(locale: string | null | undefined): string {
  return getLocaleDescriptor(locale).nativeName;
}
