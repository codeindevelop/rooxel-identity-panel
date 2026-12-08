import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './locales/en.json';
import fa from './locales/fa.json';
import de from './locales/de.json';
import fr from './locales/fr.json';
import es from './locales/es.json';
import ar from './locales/ar.json';
import ru from './locales/ru.json';
import zh from './locales/zh.json';
import ja from './locales/ja.json';
import ko from './locales/ko.json';
import hi from './locales/hi.json';
import tr from './locales/tr.json';
import az from './locales/az.json';
import ku from './locales/ku.json';
import pt from './locales/pt.json';

export const LOCALE_STORAGE_KEY = 'rooxel-locale';
export const DEFAULT_LOCALE = 'fa' as const;

const resources = {
  en: { translation: en },
  fa: { translation: fa },
  de: { translation: de },
  fr: { translation: fr },
  es: { translation: es },
  ar: { translation: ar },
  ru: { translation: ru },
  zh: { translation: zh },
  ja: { translation: ja },
  ko: { translation: ko },
  hi: { translation: hi },
  tr: { translation: tr },
  az: { translation: az },
  ku: { translation: ku },
  pt: { translation: pt },
};

if (typeof window !== 'undefined') {
  i18n.use(LanguageDetector);
}

i18n.use(initReactI18next).init({
  resources,
  fallbackLng: DEFAULT_LOCALE,
  lng: DEFAULT_LOCALE,
  debug: process.env.NODE_ENV === 'development',
  interpolation: {
    escapeValue: false,
  },
  detection: {
    order: ['localStorage'],
    caches: ['localStorage'],
    lookupLocalStorage: LOCALE_STORAGE_KEY,
  },
  react: {
    useSuspense: false,
  },
});

export const supportedLocales = [
  { code: 'fa', name: 'Persian', nativeName: 'فارسی', rtl: true },
  { code: 'en', name: 'English', nativeName: 'English', rtl: false },
  { code: 'de', name: 'German', nativeName: 'Deutsch', rtl: false },
  { code: 'fr', name: 'French', nativeName: 'Français', rtl: false },
  { code: 'es', name: 'Spanish', nativeName: 'Español', rtl: false },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', rtl: true },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', rtl: false },
  { code: 'zh', name: 'Chinese', nativeName: '中文', rtl: false },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', rtl: false },
  { code: 'ko', name: 'Korean', nativeName: '한국어', rtl: false },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', rtl: false },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', rtl: false },
  { code: 'az', name: 'Azerbaijani', nativeName: 'Azərbaycan dili', rtl: false },
  { code: 'ku', name: 'Kurdish', nativeName: 'Kurdî', rtl: true },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', rtl: false },
] as const;

export type SupportedLocale = (typeof supportedLocales)[number]['code'];

export function isSupportedLocale(value: string | null | undefined): value is SupportedLocale {
  return Boolean(value && supportedLocales.some((locale) => locale.code === value));
}

export function getLocaleDirection(locale: SupportedLocale): 'ltr' | 'rtl' {
  const found = supportedLocales.find((l) => l.code === locale);
  return found?.rtl ? 'rtl' : 'ltr';
}

export function getLocaleName(locale: SupportedLocale): string {
  const found = supportedLocales.find((l) => l.code === locale);
  return found?.nativeName || locale;
}

export default i18n;