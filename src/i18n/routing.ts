import { defineRouting } from 'next-intl/routing';
import { DEFAULT_LOCALE, LOCALES, type AppLocale } from './metadata';

function withFallback(
  overrides: Partial<Record<AppLocale, string>>,
  fallbackPath: string
): Record<AppLocale, string> {
  const result = {} as Record<AppLocale, string>;
  for (const locale of LOCALES) {
    result[locale] = overrides[locale] ?? fallbackPath;
  }
  return result;
}

export const localizedPathnames = {
  '/': '/',
  '/signin': withFallback(
    {
      fa: '/ورود',
      ar: '/تسجيل-الدخول',
      'az-IR': '/ورود',
      ku: '/چوونەژوورەوە',
      de: '/anmelden',
      fr: '/connexion',
      es: '/iniciar-sesion',
      tr: '/giris',
      az: '/daxil-ol',
      pt: '/entrar',
    },
    '/signin'
  ),
  '/signup': withFallback(
    {
      fa: '/ثبت-نام',
      ar: '/إنشاء-حساب',
      'az-IR': '/ثبت-نام',
      ku: '/تۆمارکردن',
      de: '/registrieren',
      fr: '/inscription',
      es: '/registro',
      tr: '/kayit-ol',
      az: '/qeydiyyat',
      pt: '/criar-conta',
    },
    '/signup'
  ),
  '/forgot-password': withFallback(
    {
      fa: '/بازیابی-رمز-عبور',
      ar: '/نسيت-كلمة-المرور',
      'az-IR': '/بازیابی-رمز-عبور',
      ku: '/لەبیرچوونی-وشەی-نهێنی',
      de: '/passwort-vergessen',
      fr: '/mot-de-passe-oublie',
      es: '/recuperar-contrasena',
      tr: '/sifremi-unuttum',
      az: '/sifreni-unutdum',
      pt: '/recuperar-senha',
    },
    '/forgot-password'
  ),
  '/reset-password': withFallback(
    {
      fa: '/تغییر-رمز-عبور',
      ar: '/إعادة-تعيين-كلمة-المرور',
      'az-IR': '/تغییر-رمز-عبور',
      ku: '/نوێکردنەوەی-وشەی-نهێنی',
      de: '/passwort-zuruecksetzen',
      fr: '/reinitialiser-mot-de-passe',
      es: '/restablecer-contrasena',
      tr: '/sifre-sifirla',
      az: '/sifreni-yenile',
      pt: '/redefinir-senha',
    },
    '/reset-password'
  ),
  '/verify-email': withFallback(
    {
      fa: '/تایید-ایمیل',
      ar: '/تأكيد-البريد',
      'az-IR': '/تایید-ایمیل',
      ku: '/دڵنیاکردنەوەی-ئیمەیڵ',
    },
    '/verify-email'
  ),
  '/mfa-setup': withFallback(
    {
      fa: '/تنظیم-احراز-دومرحله-ای',
      ar: '/إعداد-التحقق-الثنائي',
      'az-IR': '/تنظیم-احراز-دومرحله-ای',
      ku: '/ڕێکخستنی-دوو-هەنگاو',
    },
    '/mfa-setup'
  ),
  '/auth/oauth/callback': '/auth/oauth/callback',
  '/dashboard': withFallback(
    {
      fa: '/داشبورد',
      ar: '/لوحة-التحكم',
      'az-IR': '/داشبورد',
      ku: '/داشبۆرد',
      tr: '/panel',
      az: '/idare-paneli',
      pt: '/painel',
    },
    '/dashboard'
  ),
  '/profile': withFallback(
    {
      fa: '/پروفایل',
      ar: '/الملف-الشخصي',
      'az-IR': '/پروفایل',
      ku: '/پرۆفایل',
      de: '/profil',
      fr: '/profil',
      es: '/perfil',
      tr: '/profil',
      az: '/profil',
      pt: '/perfil',
    },
    '/profile'
  ),
  '/account': withFallback(
    {
      fa: '/حساب-کاربری',
      ar: '/الحساب',
      'az-IR': '/حساب-کاربری',
      ku: '/هەژمار',
      de: '/konto',
      fr: '/compte',
      es: '/cuenta',
      tr: '/hesap',
      az: '/hesab',
      pt: '/conta',
    },
    '/account'
  ),
  '/security': withFallback(
    {
      fa: '/امنیت',
      ar: '/الأمان',
      'az-IR': '/امنیت',
      ku: '/ئاسایش',
      de: '/sicherheit',
      fr: '/securite',
      es: '/seguridad',
      tr: '/guvenlik',
      az: '/tehlukesizlik',
      pt: '/seguranca',
    },
    '/security'
  ),
  '/sessions': withFallback(
    {
      fa: '/نشست-های-فعال',
      ar: '/الجلسات',
      'az-IR': '/نشست-های-فعال',
      ku: '/دانیشتنەکان',
      de: '/sitzungen',
      fr: '/sessions',
      es: '/sesiones',
      tr: '/oturumlar',
      az: '/sessiyalar',
      pt: '/sessoes',
    },
    '/sessions'
  ),
  '/settings': withFallback(
    {
      fa: '/تنظیمات',
      ar: '/الإعدادات',
      'az-IR': '/تنظیمات',
      ku: '/ڕێکخستنەکان',
      de: '/einstellungen',
      fr: '/parametres',
      es: '/configuracion',
      tr: '/ayarlar',
      az: '/parametrler',
      pt: '/configuracoes',
    },
    '/settings'
  ),
  '/notifications': withFallback(
    {
      fa: '/اعلان-ها',
      ar: '/الإشعارات',
      'az-IR': '/اعلان-ها',
      ku: '/ئاگادارکردنەوەکان',
      de: '/benachrichtigungen',
      tr: '/bildirimler',
      az: '/bildirisler',
      pt: '/notificacoes',
    },
    '/notifications'
  ),
  '/activity': withFallback(
    {
      fa: '/فعالیت-ها',
      ar: '/النشاط',
      'az-IR': '/فعالیت-ها',
      ku: '/چالاکییەکان',
      de: '/aktivitaet',
      fr: '/activite',
      es: '/actividad',
      tr: '/etkinlik',
      az: '/fealiyyet',
      pt: '/atividade',
    },
    '/activity'
  ),
  '/devices': withFallback(
    {
      fa: '/دستگاه-ها',
      ar: '/الأجهزة',
      'az-IR': '/دستگاه-ها',
      ku: '/ئامێرەکان',
      de: '/geraete',
      fr: '/appareils',
      es: '/dispositivos',
      tr: '/cihazlar',
      az: '/cihazlar',
      pt: '/dispositivos',
    },
    '/devices'
  ),
  '/api-keys': withFallback(
    {
      fa: '/کلیدهای-api',
      ar: '/مفاتيح-api',
      'az-IR': '/کلیدهای-api',
      ku: '/کلیلەکانی-api',
    },
    '/api-keys'
  ),
  '/team': withFallback(
    {
      fa: '/تیم',
      ar: '/الفريق',
      'az-IR': '/تیم',
      ku: '/تیم',
      tr: '/ekip',
      az: '/komanda',
      pt: '/equipe',
    },
    '/team'
  ),
} as const;

export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: DEFAULT_LOCALE,
  localeDetection: false,
  localePrefix: 'always',
  pathnames: localizedPathnames,
});

export type CanonicalPathname = keyof typeof localizedPathnames;
