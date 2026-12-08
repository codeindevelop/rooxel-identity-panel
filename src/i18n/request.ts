import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';
import type { AppLocale } from './metadata';

const messageLoaders: Record<AppLocale, () => Promise<{ default: Record<string, unknown> }>> = {
  fa: () => import('./locales/fa.json'),
  en: () => import('./locales/en.json'),
  de: () => import('./locales/de.json'),
  fr: () => import('./locales/fr.json'),
  es: () => import('./locales/es.json'),
  ar: () => import('./locales/ar.json'),
  ru: () => import('./locales/ru.json'),
  zh: () => import('./locales/zh.json'),
  ja: () => import('./locales/ja.json'),
  ko: () => import('./locales/ko.json'),
  hi: () => import('./locales/hi.json'),
  tr: () => import('./locales/tr.json'),
  az: () => import('./locales/az.json'),
  'az-IR': () => import('./locales/az-IR.json'),
  ku: () => import('./locales/ku.json'),
  pt: () => import('./locales/pt.json'),
};

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? (requested as AppLocale)
    : routing.defaultLocale;

  const messages = (await messageLoaders[locale]()).default;

  return {
    locale,
    messages,
    timeZone: 'Asia/Tehran',
  };
});
