# ROOXEL Identity Panel — Complete Next.js Architecture, Localization, Authentication, UI System & Engineering Implementation

## 1. Your Role and Mission

Act as a Principal Frontend Architect, Senior Next.js Engineer, UI/UX Engineer, Security Engineer, and Test Engineer.

Your task is to audit, complete, and improve the existing **ROOXEL Identity Panel** project located at:

`05-frontend/identity-panel/`

This is a project-specific implementation task. The Identity Panel is the only project in scope.

The project is being migrated from Vite and React Router to a production-grade Next.js application. Your responsibility is to implement the architecture, features, design system, localization, authentication, and UI behavior described in this document.

**This is an implementation task, not a planning-only task.** Do not stop after reviewing the repository or producing recommendations. Inspect the current project, prepare an implementation plan, and execute the work.

The uploaded reference contains actual code examples. Treat the examples in this prompt as implementation references. Use their visual patterns, component behavior, interaction logic, animation characteristics, and layout principles. Adapt them to the project's real dependencies and architecture instead of merely describing them.

---

# 2. Non-Negotiable Engineering Rules

Before changing anything:

1. Inspect the complete current repository structure.
2. Read the existing `AGENTS.md`, `README.md`, `package.json`, TypeScript configuration, Next.js configuration, environment examples, source code, tests, documentation, and relevant ADRs.
3. Identify the actual installed framework and dependency versions.
4. Inspect existing implementations before creating replacements.
5. Identify which features already work, which are incomplete, and which are broken.
6. Verify all previous migration claims against the actual source code.

The current filesystem is the source of truth.

Do not assume that previous reports, documentation, or instructions accurately describe the current implementation.

### Repository safety

- Never blindly overwrite or recreate existing files.
- Never remove working features simply to simplify implementation.
- Never delete files without checking imports, references, scripts, tests, workspace configuration, build configuration, deployment configuration, and documentation.
- Never execute destructive commands such as `git reset --hard`, `git clean`, database wipes, volume deletion, or destructive Docker commands.
- Preserve historical migrations and existing data.
- Never fabricate API endpoints, backend responses, authentication success, or external service capabilities.
- Do not expose environment secrets, access tokens, refresh tokens, private keys, or sensitive server configuration.
- Do not claim that a test or feature works unless you actually verify it.

If an existing implementation conflicts with this specification, investigate the conflict and resolve it carefully. Preserve useful existing functionality.

---

# 3. Required Architecture

## 3.1 Next.js App Router

The application must use the official Next.js App Router architecture.

The filesystem under `src/app/` must define the routes.

React Router must not remain as the active routing architecture.

Use:

- `next/link`
- `next/navigation`
- Next.js layouts
- Server Components
- Client Components only where interactivity requires them
- Next.js loading and error boundaries
- Next.js metadata APIs
- Next.js Route Handlers only when genuinely required

Do not define the entire route system in a centralized React Router configuration or a custom route registry.

A route registry may be used for navigation metadata, sidebar configuration, permissions, and breadcrumb labels, but it must never replace the filesystem-based App Router.

Example conceptual structure:

```text
src/
├── app/
│   ├── [locale]/
│   │   ├── (public)/
│   │   ├── (auth)/
│   │   ├── (panel)/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── api/
│   ├── manifest.ts
│   ├── robots.ts
│   ├── sitemap.ts
│   ├── global-error.tsx
│   └── not-found.tsx
│
├── core/
├── modules/
├── providers/
├── i18n/
└── ...
```

This is a conceptual reference, not permission to restructure the existing project blindly. Inspect the actual project and choose the correct compatible structure.

Every `page.tsx` should remain thin and delegate its implementation to the relevant feature module.

For example:

```tsx
import { SignInView } from "@/modules/auth/views/SignInView";

export default function SignInPage() {
  return <SignInView />;
}
```

Do not put entire feature implementations inside App Router page files.

## 3.2 Module architecture

All feature-specific code must remain inside:

`src/modules/<feature>/`

Use the established module architecture consistently:

```text
modules/
└── auth/
    ├── actions/
    ├── api/
    ├── components/
    ├── constants/
    ├── hooks/
    ├── layout/
    ├── lib/
    ├── providers/
    ├── routes/
    ├── seo/
    │   ├── metadata/
    │   └── schemas/
    ├── store/
    ├── test/
    ├── types/
    ├── utils/
    └── views/
```

Apply the same convention to every existing feature module.

Important rules:

- Pages belong in `views/`.
- Do not invent a `pages/` directory inside modules.
- Do not create alternative architecture patterns for different modules.
- Keep module-specific layout implementations in that module's `layout/` folder.
- Keep module-specific metadata and structured data in its `seo/` folder.
- Keep module-specific tests in `test/`.
- Use the root `tests/` directory for cross-module, integration, and application-level tests.
- Do not use `__tests__` as the new convention.

Use TanStack Query for server/API state where client-side query state is necessary. Use Zustand for client-side application state. Do not duplicate the same state unnecessarily across both.

---

# 4. Internationalization — next-intl

Use `next-intl` as the single localization solution.

Do not retain a parallel i18n architecture based on `react-i18next`, custom locale routing, or React Router localization.

The default locale must be Persian (`fa`).

Requirements:

- `fa` is the default locale.
- `localeDetection: false`.
- `localePrefix: 'always'`.
- Locale switching must preserve the corresponding current route.
- All user-facing content must be localized.
- Locale changes must update the document language, text direction, fonts, date formatting, number formatting, metadata, and localized URLs.
- Never let the browser's language automatically override the Persian default for a first-time visitor.
- Respect an explicit language preference saved by the user.
- Do not let stale account data overwrite a newer explicit language choice.

## 4.1 Required locales

Support these 16 locale identifiers:

```ts
export const locales = [
  "fa",
  "en",
  "de",
  "fr",
  "es",
  "ar",
  "ru",
  "zh",
  "ja",
  "ko",
  "hi",
  "tr",
  "az",
  "az-IR",
  "ku",
  "pt",
] as const;
```

Locale requirements:

| Locale | Language | Script | Direction |
|---|---|---|---|
| `fa` | Persian | Persian-Arabic | RTL |
| `en` | English | Latin | LTR |
| `de` | German | Latin | LTR |
| `fr` | French | Latin | LTR |
| `es` | Spanish | Latin | LTR |
| `ar` | Arabic | Arabic | RTL |
| `ru` | Russian | Cyrillic | LTR |
| `zh` | Chinese | Chinese | LTR |
| `ja` | Japanese | Japanese | LTR |
| `ko` | Korean | Korean | LTR |
| `hi` | Hindi | Devanagari | LTR |
| `tr` | Turkish | Latin | LTR |
| `az` | Azerbaijani | Latin | LTR |
| `az-IR` | Azerbaijani | Persian-Arabic | RTL |
| `ku` | Kurdish | Persian-Arabic | RTL |
| `pt` | Portuguese | Latin | LTR |

**Important distinctions:**

- `az` and `az-IR` are two separate locales.
- `az` must use Azerbaijani Latin characters.
- `az-IR` must use Azerbaijani content written in Persian-Arabic characters.
- Kurdish (`ku`) must use Persian-Arabic script, not Latin characters.
- Do not treat Kurdish as Arabic or Persian translations. It must have proper Kurdish translations in the requested script.
- Do not merge `az-IR` into `az`.

Create locale dictionaries and verify translation key parity.

No missing translation should silently display an untranslated internal key.

## 4.2 Reference implementation: next-intl routing

Use this sample as the routing architecture reference. Adapt it to the actual routes in the Identity Panel.

The canonical route keys must correspond to real App Router route segments. Localized public paths are URL translations, not separate physical route folders for each language.

For example, the canonical `/aboutus` route can map to `/درباره-ما` in Persian while the physical App Router segment remains canonical.

```ts
// src/i18n/routing.ts

import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: [
    "fa",
    "en",
    "de",
    "fr",
    "es",
    "ar",
    "ru",
    "zh",
    "ja",
    "ko",
    "hi",
    "tr",
    "az",
    "az-IR",
    "ku",
    "pt",
  ],

  defaultLocale: "fa",

  localeDetection: false,

  localePrefix: "always",

  pathnames: {
    "/": "/",

    "/aboutus": {
      fa: "/درباره-ما",
      en: "/aboutus",
    },

    "/auth": "/auth",

    "/auth/login": {
      fa: "/ورود",
      en: "/auth/login",
    },

    "/auth/signup": {
      fa: "/ثبت-نام",
      en: "/auth/signup",
    },

    "/auth/forgot-password": {
      fa: "/بازیابی-رمز-عبور",
      en: "/auth/forgot-password",
    },

    "/auth/reset-password": {
      fa: "/تغییر-رمز-عبور",
      en: "/auth/reset-password",
    },

    "/dashboard": {
      fa: "/داشبورد",
      en: "/dashboard",
    },

    "/profile": {
      fa: "/پروفایل",
      en: "/profile",
    },

    "/account": {
      fa: "/حساب-کاربری",
      en: "/account",
    },

    "/security": {
      fa: "/امنیت",
      en: "/security",
    },

    "/sessions": {
      fa: "/نشست-های-فعال",
      en: "/sessions",
    },

    "/settings": {
      fa: "/تنظیمات",
      en: "/settings",
    },

    "/notifications": {
      fa: "/اعلان-ها",
      en: "/notifications",
    },

    "/activity": {
      fa: "/فعالیت-ها",
      en: "/activity",
    },

    "/devices": {
      fa: "/دستگاه-ها",
      en: "/devices",
    },
  },
});

export type AppLocale = (typeof routing.locales)[number];

export const RTL_LOCALES: AppLocale[] = [
  "fa",
  "ar",
  "az-IR",
  "ku",
];

export function isRtlLocale(locale: string): boolean {
  return RTL_LOCALES.includes(locale as AppLocale);
}

export function usesEstedadFont(locale: string): boolean {
  return isRtlLocale(locale);
}
```

The route list above is an example of the required pattern, not a substitute for auditing and mapping every actual Identity Panel route.

For every real route:

1. Define its canonical App Router path.
2. Define its localized public pathname.
3. Use a meaningful Persian pathname for Persian.
4. Use an appropriate translated pathname where supported.
5. If a translation is not available, use the English pathname as the fallback.
6. Keep dynamic parameters such as `[id]` and `[slug]` stable.
7. Preserve the current page when changing languages.
8. Generate correct canonical URLs and `hreflang` alternates.
9. Verify that every configured pathname resolves to a real route.

Do not create fake public pages solely to populate the routing configuration.

---

# 5. Next.js Middleware / Proxy Convention

Implement request interception using the convention supported by the actual installed Next.js version.

Inspect the installed Next.js version before choosing between `middleware.ts` and the newer request-interception convention. Do not blindly use deprecated examples.

The request-interception layer must handle:

- Locale routing.
- Public route classification.
- Guest-only route classification.
- Protected route classification.
- Authentication-aware navigation.
- Safe redirects.
- Locale preservation.
- Validated callback URLs.

Public pages must remain accessible without authentication.

Guest-only pages include login, registration, password recovery, and other appropriate unauthenticated flows.

Protected pages require a valid authenticated session.

Do not rely on client-side route guards as a security boundary. Server-side session validation and authorization are mandatory.

Avoid redirect loops.

Preserve a callback URL only after validating it. Reject:

- External origins.
- Protocol-relative URLs such as `//example.com`.
- Backslash-based URL bypasses.
- Invalid or malformed callback values.

---

# 6. Authentication — Auth.js / NextAuth

Use Auth.js (NextAuth) as the authentication and session management framework.

Do not retain a separate custom authentication architecture that competes with Auth.js.

Before implementation, inspect the actual ROOXEL Main API authentication contract and existing API code.

Determine:

- Login endpoint and request body.
- Registration endpoint and request body.
- Refresh-token behavior.
- Logout behavior.
- Session validation endpoint.
- Email verification behavior.
- Password recovery behavior.
- Password reset behavior.
- MFA/OTP support.
- OAuth support.
- Token expiration behavior.
- Error response structure.

Do not invent missing endpoints.

## 6.1 Security requirements

- Use secure server-managed Auth.js sessions.
- Prefer HttpOnly, Secure, SameSite cookies where appropriate.
- Keep backend access and refresh tokens server-side.
- Never expose backend tokens through a browser-readable session object.
- Never store access or refresh tokens in localStorage.
- Do not return secrets from Auth.js callbacks.
- Validate callback URLs.
- Implement session expiration and refresh coordination.
- Handle logout and invalidation correctly.
- Prevent open redirects.
- Avoid leaking backend error details or stack traces to the browser.
- Use CSRF protections appropriate to the selected Auth.js flow.
- Apply rate limiting where supported by the infrastructure.
- Do not report authentication success before the backend confirms it.

If the backend currently returns Bearer token pairs in JSON, keep those tokens inside the server-managed Auth.js session lifecycle. Do not pretend that the backend already supports HttpOnly cookies.

If an integration requires backend changes, document it as an external dependency rather than fabricating a solution.

## 6.2 Authentication pages

Implement and verify the actual required authentication flows:

- Sign in.
- Sign up.
- Forgot password.
- Reset password.
- Email verification.
- OTP/MFA verification.
- MFA setup, if supported.
- OAuth callback, if supported.
- Complete profile, if required by the backend.

Each page must have real validation, loading, error, success, and disabled states.

---

# 7. Backend API Integration — MAIN_API_SERVER

The backend server URL must be configured using:

```env
MAIN_API_SERVER=https://api.example.com
```

The actual environment example must document the correct variable.

**Do not use `NEXT_PUBLIC_MAIN_API_SERVER`.**

The backend base URL must remain server-only.

Never expose `MAIN_API_SERVER` to browser JavaScript.

## 7.1 No Next.js rewrite proxy architecture

Do not configure `next.config.ts` rewrites that forward `/api/*` to an external backend.

Do not use `API_PROXY_TARGET`, `API_BASE_URL` exposed to the browser, or a similar public proxy architecture.

Instead:

1. Create a centralized server-only API client.
2. Read `MAIN_API_SERVER` exclusively on the server.
3. Call the external Main API from Server Components, Server Actions, or server-side Route Handlers where appropriate.
4. Keep credentials and tokens on the server.
5. Validate incoming input.
6. Normalize backend errors.
7. Use explicit request and response types.
8. Apply timeouts and cancellation.
9. Handle refresh-token concurrency.
10. Log safely without sensitive payloads.

Server Components should perform initial page data loading whenever appropriate.

For interactive mutations, prefer Server Actions where suitable. If a same-origin Route Handler is necessary, it must be a server-side integration boundary and must never expose backend secrets.

Client Components must not directly call the external Main API.

Do not place backend endpoint URLs or authentication implementation details in client bundles.

## 7.2 Missing API server behavior

This requirement is critical.

If `MAIN_API_SERVER` is missing, invalid, unreachable, or unavailable:

**The application must still start and render public and authentication pages.**

The following must remain accessible:

- Login page.
- Registration page.
- Password recovery page.
- Other public pages.
- Static content.
- Public layouts.
- Localization and language switching.
- Theme selection.
- Cookie consent.

Do not make the entire application fail during startup because an API server is unavailable.

Do not force public pages to wait for a backend connection.

For authentication pages:

- Render the complete UI.
- Disable or appropriately handle submission if the backend is unavailable.
- Display a clear localized message.
- Do not show fake success.
- Allow the user to retry when connectivity returns.

For protected pages:

- Handle unavailable sessions and backend connectivity distinctly.
- Do not confuse an API outage with an invalid password.
- Avoid redirect loops.

---

# 8. Online / Offline Status and Connectivity

Create a global connectivity system.

When the browser is offline, display a persistent, localized status alert in the application's top bar.

Example messages:

- Persian: `اتصال اینترنت شما قطع شده است.`
- English: `You are currently offline.`

When the connection returns, update the status appropriately.

Requirements:

- Use `navigator.onLine` and browser `online` / `offline` events as initial signals.
- Add a real backend connectivity check.
- Distinguish browser offline from Main API unavailable.
- Distinguish authentication errors from connectivity errors.
- Avoid excessive health-check requests.
- Use appropriate retry intervals and backoff.
- Keep public pages usable while offline where their content is available.
- Do not cache sensitive authenticated data in the service worker.

## 8.1 VPN advisory

The interface should support a localized advisory suggesting that the user disable their VPN if doing so is necessary to reach ROOXEL services.

Example:

- Persian: `برای دسترسی بهتر به سرویس، VPN خود را خاموش کنید و مجدداً بررسی کنید.`
- English: `For better access, try disabling your VPN and checking again.`

However, browsers do not provide a reliable standard API for detecting whether a VPN is enabled.

Therefore:

- Never claim that VPN use has been detected without a genuine, reliable signal.
- Do not infer VPN usage from a single failed API request.
- Do not falsely label ordinary network failures as VPN problems.
- Show this advisory only when a reliable diagnostic or an explicitly configured network policy justifies it.
- Otherwise show a neutral connectivity troubleshooting message.

---

# 9. Design System and Theme Architecture

All global styles must be organized under:

`src/core/assets/css/`

The theme configuration must live under:

`src/core/theme/`

Inspect the existing structure and align with it rather than creating duplicate style systems.

Use shadcn/ui conventions and semantic CSS variables.

The initial theme must be **Light**.

Default theme settings:

```ts
type ThemeMode = "light" | "dark" | "system";

type AccentPreset =
  | "blue"
  | "lime"
  | "turquoise"
  | "black"
  | "yellow";
```

The five ROOXEL color presets:

| Preset | Color |
|---|---|
| Blue | `#398BFE` |
| Lime | `#D1FB14` |
| Turquoise | `#01F7D8` |
| Black | `#0E0E10` |
| Yellow | `#FFC000` |

Blue must be the default primary accent.

The user must be able to change:

- Light / Dark / System mode.
- Primary accent preset.

The theme system must:

- Use semantic shadcn-compatible variables.
- Support both RTL and LTR.
- Avoid hardcoded colors in individual components.
- Keep all button, input, card, border, background, muted, destructive, and focus colors consistent.
- Persist the user's selection safely.
- Avoid theme flickering before hydration.
- Respect reduced motion.
- Support accessible contrast in both themes.

Use CSS variables rather than hardcoding colors in feature components.

All cards, including authentication cards, must have consistent rounded corners and a coherent radius scale.

---

# 10. Icon System — Solar Icons Only

Use `@solar-icons/react`.

Lucide must not be used in the final UI.

The reference snippets below contain Lucide imports because they are design references. Replace every such icon with the appropriate Solar icon.

Centralize application icons in:

`src/core/icons/index.ts`

Requirements:

- Organize icons into categories.
- Use the package's actual installed export names and supported variants.
- Inspect the installed Solar Icons package and its documentation.
- Do not guess icon export names.
- Do not import thousands of unused icons.
- Export a consistent application-level icon API.
- Keep all application icon usage centralized through the registry.
- Add a preview URL beside each icon's registry entry.

Example registry documentation:

```ts
/**
 * Chat Square Dots
 * Preview:
 * https://solar-icons.dev/icons?icon=chat-square-dots
 */
```

Create a validation script and expose:

```bash
npm run icons:check
```

It must detect invalid icon imports and prevent Lucide usage in application source code.

Use Solar icons for:

- Alerts.
- Toasts.
- Sidebar navigation.
- Breadcrumbs.
- Header controls.
- OTP status.
- Drawer controls.
- Notifications.
- Empty states.
- Loading-related status indicators.

---

# 11. Typography and Next.js Local Fonts

Use `next/font/local`.

Do not use manually injected remote font stylesheets.

Inspect the actual font files before defining their paths. Never reference files that do not exist.

The following is the reference implementation pattern:

```ts
// src/core/fonts/index.ts

import localFont from "next/font/local";

export const estedadFont = localFont({
  src: [
    {
      path: "./files/estedad/estedad.woff2",
      weight: "100 1000",
    },
  ],
  variable: "--font-estedad",
  display: "swap",
});

export const sfUiFont = localFont({
  src: [
    {
      path: "./files/sf-ui/sf-ui-display-ultralight.woff",
      weight: "100",
      style: "normal",
    },
    {
      path: "./files/sf-ui/sf-ui-display-thin.woff",
      weight: "200",
      style: "normal",
    },
    {
      path: "./files/sf-ui/sf-ui-display-light.woff",
      weight: "300",
      style: "normal",
    },
    {
      path: "./files/sf-ui/sf-ui-display-medium.woff",
      weight: "500",
      style: "normal",
    },
    {
      path: "./files/sf-ui/sf-ui-display-heavy.woff",
      weight: "600",
      style: "normal",
    },
    {
      path: "./files/sf-ui/sf-ui-display-bold.woff",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-sf-ui",
  display: "swap",
});
```

Font selection:

- RTL locales: Estedad.
- LTR locales: SF UI Display.
- Use actual available weights.
- If a requested font file is missing, document the missing asset and use a deliberate fallback.
- Do not fabricate font files.
- Ensure font loading works in production builds.

---

# 12. Shared Localization Libraries

Create or complete centralized utilities under the existing shared `lib` architecture.

Required utilities:

```text
src/
└── lib/
    ├── jalali-datetime/
    ├── persian-digits/
    ├── favicon/
    ├── format-locale-number/
    ├── persian-price/
    └── yup-validate/
```

Adapt this structure to the actual established project conventions.

## 12.1 jalali-datetime

Provide reusable Jalali date formatting.

When the selected locale is `fa`, show dates in the Persian calendar.

For other locales, use the appropriate locale-aware calendar and formatting.

Support:

- Date formatting.
- Date-time formatting.
- Relative dates.
- Date parsing where appropriate.
- Time zones.
- Consistent server/client output.

Do not introduce hydration mismatches.

## 12.2 persian-digits

Allow users to enter Persian and Arabic numerals.

Normalize digits to ASCII before sending values to the backend.

Example:

```ts
export function normalizeDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (digit) =>
      String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)),
    )
    .replace(/[٠-٩]/g, (digit) =>
      String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)),
    );
}
```

Use this utility for numeric inputs, OTP fields, phone numbers, and other relevant forms.

## 12.3 format-locale-number

Provide centralized locale-aware number formatting.

Support:

- Decimal values.
- Integer values.
- Thousands separators.
- Negative values.
- Currency values.
- Persian and Arabic digit display.
- Correct backend normalization.

## 12.4 persian-price

Provide a dedicated price formatter for Persian display.

Requirements:

- Consistent digit formatting.
- Correct currency unit.
- Correct placement of currency text.
- Consistent separators.
- No floating-point formatting errors.
- Configurable currency metadata.

## 12.5 yup-validate

Centralize Yup validation schemas and localized validation messages.

Requirements:

- Localized required-field messages.
- Email validation.
- Password validation.
- Password confirmation.
- Phone number validation.
- Numeric validation.
- OTP validation.
- Reusable schema helpers.

Do not duplicate the same validation rules throughout different feature modules.

Validation error messages must animate smoothly into view instead of appearing abruptly.

---

# 13. Motion and Interaction Standards

Use the installed Motion library (`motion/react`) if it is compatible with the project.

Animations must feel:

- Smooth.
- Controlled.
- Consistent.
- Subtle.
- Responsive.
- Professional.

Avoid exaggerated transitions and unnecessary animation.

Use:

- `AnimatePresence`.
- Spring transitions where appropriate.
- Short easing transitions for small UI changes.
- Layout animations for changing lists.
- Reduced-motion support.

Every animation must respect `prefers-reduced-motion`.

Do not animate every element independently without a design reason.

Hover states should be smooth, with appropriate transitions for:

- Cards.
- Buttons.
- Inputs.
- Navigation.
- Dropdowns.
- Drawers.
- Tooltips.
- Sidebar elements.

---

# 14. Alert Components

Create a shared Alert system inspired by the following sample.

The sample's visual hierarchy, spacing, icon placement, title, description, and semantic colors must guide the implementation.

Replace Lucide with Solar icons.

```tsx
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";

const alerts = [
  {
    icon: "info",
    title: "Scheduled maintenance",
    description:
      "The dashboard will be read only on Sunday from 2:00 to 3:00 AM UTC.",
    tone: "info",
  },
  {
    icon: "check-circle",
    title: "Domain verified",
    description: "The domain is connected and SSL is active.",
    tone: "success",
  },
  {
    icon: "danger-triangle",
    title: "Your trial ends in 3 days",
    description: "Add a payment method to keep your projects running.",
    tone: "warning",
  },
  {
    icon: "danger-circle",
    title: "Build failed",
    description: "A validation error occurred.",
    tone: "error",
  },
];

export function AlertExamples() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      {alerts.map((alert) => (
        <Alert
          key={alert.title}
          data-tone={alert.tone}
          className="rounded-xl"
        >
          <AppIcon name={alert.icon} />
          <AlertTitle>{alert.title}</AlertTitle>
          <AlertDescription className="text-foreground/80">
            {alert.description}
          </AlertDescription>
        </Alert>
      ))}
    </div>
  );
}
```

`AppIcon` represents the project's centralized Solar icon adapter. Implement it according to the actual icon registry rather than creating an unverified external API.

Alert tones:

- Information: blue.
- Success: green/teal.
- Warning: yellow/amber.
- Error: red.
- Critical: orange/red where appropriate.

All alerts must support localized content and accessible announcements.

---

# 15. Global Toast Notification System

Build a reusable global toast system.

The toast must appear:

- Top-right in LTR.
- Top-left in RTL.

Every toast must contain an appropriate Solar icon.

Toast types:

- Success.
- Error.
- Warning.
- Information.

Required behavior:

1. Smooth animated entry.
2. Smooth animated exit.
3. Close button (`X`).
4. Swipe/drag-to-dismiss.
5. Progress bar.
6. Progress pauses on hover.
7. Progress resumes when the pointer leaves.
8. Automatic dismissal.
9. Manual dismissal.
10. Multiple toasts stacked vertically.
11. Accessible live-region announcements.
12. Reduced-motion support.
13. Correct RTL/LTR positioning.
14. No overlap with header controls or mobile safe areas.

Use the following reference as the animation and interaction model:

```tsx
"use client";

import { useState } from "react";
import {
  AnimatePresence,
  motion,
} from "motion/react";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";

const MotionButton = motion.create("button");

interface AlertToastDemoProps {
  title?: string;
  description?: string;
}

export function AlertToastDemo({
  title = "Payment successful",
  description =
    "Your transaction has been processed and a receipt was sent to your email.",
}: AlertToastDemoProps) {
  const [visible, setVisible] = useState(true);

  return (
    <div className="w-full max-w-md">
      <AnimatePresence>
        {visible && (
          <motion.div
            layout
            initial={{
              opacity: 0,
              y: -10,
              scale: 0.98,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: -6,
              scale: 0.98,
              filter: "blur(4px)",
              transition: {
                duration: 0.2,
                ease: "easeOut",
              },
            }}
            transition={{
              type: "spring",
              stiffness: 420,
              damping: 34,
              mass: 0.7,
            }}
          >
            <Alert className="relative flex items-start gap-3 overflow-hidden rounded-xl border-border/60 bg-card py-3.5 pe-10 ps-4">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-teal-400/10">
                <AppIcon
                  name="check-circle"
                  className="size-4 text-teal-400"
                />
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-1 pt-0.5">
                <AlertTitle className="text-sm font-medium">
                  {title}
                </AlertTitle>

                <AlertDescription className="text-xs text-muted-foreground">
                  {description}
                </AlertDescription>
              </div>

              <MotionButton
                type="button"
                initial="rest"
                whileHover="hover"
                whileTap={{ scale: 0.92 }}
                onClick={() => setVisible(false)}
                className="absolute end-3 top-3 grid size-6 place-items-center rounded-full text-muted-foreground hover:text-foreground"
                aria-label="Dismiss notification"
              >
                <AppIcon name="close" className="size-4" />
              </MotionButton>

              <motion.div
                className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-teal-400"
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: 5, ease: "linear" }}
              />
            </Alert>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
```

This is a visual and behavioral reference. The production implementation must improve it with:

- Real toast lifecycle management.
- Hover-aware timer management.
- Swipe dismissal.
- Multiple toast queue management.
- RTL-aware drag behavior.
- Cleanup of timers and listeners.
- A proper progress animation that pauses and resumes.
- Unique toast IDs.
- Configurable duration.
- Accessible keyboard and screen-reader behavior.

Do not use a permanently running CSS animation that continues while the toast is hovered.

---

# 16. Stacked Notifications

Implement a stacked notification interface inspired by this reference.

The stack should show multiple cards layered over one another when collapsed. On hover, focus, or interaction, it should expand into a readable list.

Cards must be draggable and dismissible.

Use this reference for the behavior:

```tsx
"use client";

import { useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";

const MAX_FEED = 4;
const PEEK_COUNT = 3;
const CARD_HEIGHT = 96;
const LIST_GAP = 8;
const PEEK_Y = 10;
const PEEK_SCALE = 0.05;
const DISMISS_OFFSET = 90;
const DISMISS_VELOCITY = 500;

const spring = {
  type: "spring",
  stiffness: 380,
  damping: 32,
} as const;

const tween = {
  duration: 0.2,
  ease: "easeOut",
} as const;

export interface NotificationItem {
  app: string;
  title: string;
  message: string;
  icon: string;
  tone: "blue" | "teal" | "orange" | "red";
}

interface FeedEntry {
  id: number;
  item: number;
  arrivedAt: number;
  unread: boolean;
}

interface NotificationCardProps {
  item: NotificationItem;
  entry: FeedEntry;
  position: number;
  expanded: boolean;
  reduce: boolean;
  onDismiss: () => void;
}

function NotificationCard({
  item,
  entry,
  position,
  expanded,
  reduce,
  onDismiss,
}: NotificationCardProps) {
  const [exitX, setExitX] = useState(0);

  const x = useMotionValue(0);
  const dragOpacity = useTransform(
    x,
    [-160, 0, 160],
    [0, 1, 0],
  );

  const isFront = position === 0;
  const interactive = expanded || isFront;
  const hidden = !expanded && position >= PEEK_COUNT;

  const target = expanded
    ? {
        y: position * (CARD_HEIGHT + LIST_GAP),
        scale: 1,
      }
    : {
        y: position * PEEK_Y,
        scale: 1 - position * PEEK_SCALE,
      };

  return (
    <motion.div
      initial={
        reduce
          ? { opacity: 0 }
          : {
              opacity: 0,
              y: -CARD_HEIGHT / 2,
              scale: 0.92,
            }
      }
      animate={{
        ...target,
        opacity: hidden ? 0 : 1,
      }}
      exit={
        exitX !== 0
          ? {
              x: exitX,
              opacity: 0,
              transition: { duration: 0.25 },
            }
          : {
              opacity: 0,
              scale: 0.9,
              transition: reduce
                ? tween
                : {
                    duration: 0.2,
                    delay: position * 0.04,
                  },
            }
      }
      transition={reduce ? tween : spring}
      style={{
        x,
        zIndex: MAX_FEED + 1 - position,
      }}
      drag={interactive ? "x" : false}
      dragSnapToOrigin
      dragMomentum={false}
      onDragEnd={(_, info) => {
        if (
          Math.abs(info.offset.x) > DISMISS_OFFSET ||
          Math.abs(info.velocity.x) > DISMISS_VELOCITY
        ) {
          setExitX(info.offset.x < 0 ? -420 : 420);
          onDismiss();
        }
      }}
      className="absolute inset-x-0 top-0 h-24 rounded-2xl"
    >
      <motion.div
        style={{ opacity: dragOpacity }}
        className="h-full"
      >
        <div className="flex h-full items-center gap-3 p-4">
          <div
            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10"
          >
            <AppIcon name={item.icon} className="size-5" />
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-xs text-muted-foreground">
              {item.app}
            </span>

            <p className="truncate text-sm font-semibold">
              {item.title}
            </p>

            <p className="truncate text-sm text-muted-foreground">
              {item.message}
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function NotificationStackReference({
  notifications,
}: {
  notifications: NotificationItem[];
}) {
  const reduce = useReducedMotion() ?? false;
  const [expanded, setExpanded] = useState(false);

  const [feed, setFeed] = useState<FeedEntry[]>([]);

  const dismiss = (id: number) => {
    setFeed((current) =>
      current.filter((entry) => entry.id !== id),
    );
  };

  if (notifications.length === 0) return null;

  return (
    <motion.div
      role="region"
      aria-label="Notifications"
      tabIndex={0}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      onFocus={() => setExpanded(true)}
      initial={false}
      animate={{
        height: expanded
          ? Math.max(feed.length, 1) * (CARD_HEIGHT + LIST_GAP) - LIST_GAP
          : CARD_HEIGHT + Math.max(0, Math.min(feed.length, PEEK_COUNT) - 1) * PEEK_Y,
      }}
      transition={reduce ? tween : spring}
      className="relative outline-none"
    >
      <AnimatePresence initial={false}>
        {feed.map((entry, position) => (
          <NotificationCard
            key={entry.id}
            item={notifications[entry.item]}
            entry={entry}
            position={position}
            expanded={expanded}
            reduce={reduce}
            onDismiss={() => dismiss(entry.id)}
          />
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
```

The snippet illustrates the visual behavior, not a complete notification data service.

Implement the full production behavior:

- Real notification data.
- Correct arrival timestamps.
- Unique IDs.
- Unread state.
- Read state.
- Clear all.
- Empty state.
- Maximum stack size.
- Smooth expansion and collapse.
- Keyboard focus support.
- Correct RTL/LTR behavior.
- Mobile touch interactions.
- Accessible labels.
- Reduced motion.

Do not create fake notification data in production.

---

# 17. Breadcrumb System

Dashboard and internal pages must have a consistent breadcrumb.

Use the following reference style:

- Home item displayed as an outlined badge.
- Intermediate navigation items displayed as badges.
- Separators between items.
- Current page displayed as a page item.
- Where appropriate, the current section can provide a dropdown menu to related pages.

Reference implementation:

```tsx
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Badge } from "@/components/ui/badge";

export function BreadcrumbReference() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/">
            <Badge
              variant="outline"
              className="text-muted-foreground hover:text-foreground"
            >
              <AppIcon name="home" className="size-3" />
              Home
            </Badge>
          </BreadcrumbLink>
        </BreadcrumbItem>

        <BreadcrumbSeparator>
          /
        </BreadcrumbSeparator>

        <BreadcrumbItem>
          <BreadcrumbLink href="/design-system">
            <Badge
              variant="outline"
              className="text-muted-foreground hover:text-foreground"
            >
              Design System
            </Badge>
          </BreadcrumbLink>
        </BreadcrumbItem>

        <BreadcrumbSeparator>
          /
        </BreadcrumbSeparator>

        <BreadcrumbItem>
          <BreadcrumbPage>
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-1">
                Components
                <AppIcon name="alt-arrow-down" className="size-4" />
              </DropdownMenuTrigger>

              <DropdownMenuContent align="start">
                <DropdownMenuItem>
                  <AppIcon name="danger-triangle" />
                  Alert
                </DropdownMenuItem>

                <DropdownMenuItem>
                  <AppIcon name="command" />
                  Buttons
                </DropdownMenuItem>

                <DropdownMenuItem>
                  <AppIcon name="chevrons-left" />
                  Breadcrumb
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
```

Implement a reusable breadcrumb system driven by the current App Router pathname and localized route metadata.

Requirements:

- Do not hardcode the current page for every route.
- Active route must be detected automatically.
- Labels must be localized.
- URLs must use next-intl navigation.
- Dynamic route parameters must be handled.
- RTL/LTR must work correctly.
- Breadcrumbs must not expose internal route IDs or untranslated keys.
- Dropdowns must contain real relevant destinations.
- Breadcrumbs must be responsive.

---

# 18. Two-Part Dashboard Sidebar

The dashboard sidebar must have two distinct sections:

1. Primary Sidebar.
2. Secondary Sidebar.

This is a core design requirement.

## 18.1 Primary Sidebar

The Primary Sidebar displays the main navigation groups as icons.

Requirements:

- Icon-only navigation.
- Smooth animated tooltips on hover.
- Localized tooltip labels.
- Clear active icon state.
- Selected icon must visually differ from unselected icons.
- Hover and active states must be distinct.
- Clicking an icon opens the corresponding Secondary Sidebar section.
- Hovering a Primary Sidebar item may reveal the associated Secondary Sidebar, as described below.
- Keyboard interaction must work.
- Mobile behavior must be responsive.

## 18.2 Secondary Sidebar

The Secondary Sidebar displays the children of the selected primary navigation group.

Requirements:

- Smooth fade/slide entrance.
- Close button.
- Clicking the close button closes the Secondary Sidebar.
- Hovering a Primary Sidebar item can reveal its associated secondary navigation.
- The selected primary item must remain visually active while one of its child routes is active.
- Active child item must be highlighted.
- Active child text must be slightly bolder.
- Active route must be derived from the actual pathname, not manually selected state.
- Subsections must be collapsible.
- Collapsing and expanding must be animated smoothly.
- Badges must be supported where relevant.
- The sidebar must not lose active state when navigating between pages.

## 18.3 Reference sidebar implementation

Use this sample as the behavior and style reference:

```tsx
"use client";

import { useState } from "react";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

import { Badge } from "@/components/ui/badge";

import { cn } from "@/lib/utils";

type NavChild = {
  id: string;
  label: string;
  icon: string;
  href: string;
  badge?: string;
};

type NavSection = {
  id: string;
  label: string;
  icon: string;
  children: NavChild[];
};

const navSections: NavSection[] = [
  {
    id: "overview",
    label: "Overview",
    icon: "widget",
    children: [
      {
        id: "home",
        label: "Home",
        icon: "home",
        href: "/dashboard",
      },
      {
        id: "analytics",
        label: "Analytics",
        icon: "chart",
        href: "/analytics",
      },
      {
        id: "reports",
        label: "Reports",
        icon: "document",
        href: "/reports",
      },
    ],
  },
  {
    id: "inbox",
    label: "Inbox",
    icon: "inbox",
    children: [
      {
        id: "messages",
        label: "Messages",
        icon: "chat",
        href: "/messages",
        badge: "4",
      },
      {
        id: "notifications",
        label: "Notifications",
        icon: "bell",
        href: "/notifications",
        badge: "12",
      },
    ],
  },
  {
    id: "workspace",
    label: "Workspace",
    icon: "users-group",
    children: [
      {
        id: "members",
        label: "Members",
        icon: "users-group",
        href: "/team",
      },
      {
        id: "roles",
        label: "Roles & Access",
        icon: "shield",
        href: "/roles",
      },
      {
        id: "billing",
        label: "Billing",
        icon: "card",
        href: "/billing",
      },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    icon: "settings",
    children: [
      {
        id: "general",
        label: "General",
        icon: "settings",
        href: "/settings",
      },
      {
        id: "security",
        label: "Security",
        icon: "shield",
        href: "/security",
      },
    ],
  },
];

export function SidebarReference() {
  const [openSections, setOpenSections] = useState(
    new Set(["overview"]),
  );

  const toggle = (id: string) => {
    setOpenSections((previous) => {
      const next = new Set(previous);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  };

  return (
    <div className="flex h-full w-64 flex-col overflow-hidden rounded-xl border bg-background">
      <div className="flex items-center gap-3 border-b px-4 py-3.5">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          R
        </div>

        <div className="flex flex-col">
          <span className="text-sm font-semibold">
            ROOXEL
          </span>
          <span className="text-xs text-muted-foreground">
            Identity
          </span>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-2">
        {navSections.map((section) => {
          const isOpen = openSections.has(section.id);

          return (
            <Collapsible
              key={section.id}
              open={isOpen}
              onOpenChange={() => toggle(section.id)}
            >
              <CollapsibleTrigger
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <AppIcon
                  name={section.icon}
                  className="size-4 shrink-0"
                />

                <span className="flex-1 text-start">
                  {section.label}
                </span>

                <AppIcon
                  name="alt-arrow-right"
                  className={cn(
                    "size-3.5 shrink-0 transition-transform duration-200",
                    isOpen && "rotate-90",
                  )}
                />
              </CollapsibleTrigger>

              <CollapsibleContent className="overflow-hidden">
                <ul className="ms-2 mt-0.5 flex flex-col gap-0.5 border-s border-border ps-3 pb-1">
                  {section.children.map((child) => (
                    <li key={child.id}>
                      <a
                        href={child.href}
                        className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm transition-colors"
                      >
                        <AppIcon
                          name={child.icon}
                          className="size-3.5 shrink-0"
                        />

                        <span className="flex-1 text-start">
                          {child.label}
                        </span>

                        {child.badge && (
                          <Badge
                            variant="secondary"
                            className="h-4 min-w-4 px-1 text-[10px]"
                          >
                            {child.badge}
                          </Badge>
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              </CollapsibleContent>
            </Collapsible>
          );
        })}
      </nav>
    </div>
  );
}
```

This code is a reference for collapsible secondary navigation. It is not the final two-part sidebar implementation.

The actual implementation must use:

- Separate PrimarySidebar and SecondarySidebar components.
- `next/link` or localized navigation components.
- Actual route-derived active state.
- The real project's navigation configuration.
- Centralized Solar icons.
- Proper tooltip behavior.
- Correct hover/click behavior.
- A dedicated close control.
- Animated transitions.
- Responsive mobile navigation.

Do not use hardcoded sample sections if those sections do not exist in the actual Identity Panel.

## 18.4 Mobile behavior

On mobile:

- Primary navigation must remain accessible.
- Secondary navigation must become an appropriate drawer or overlay.
- The content area must resize correctly.
- The close button must be accessible.
- Background scrolling must be managed correctly.
- Escape key should close dismissible overlays.
- Touch gestures must not conflict with page scrolling.

---

# 19. Dashboard Main Header

Build a reusable MainHeader for the dashboard.

It must include:

- Current page title.
- Breadcrumb.
- User avatar/profile menu.
- Notifications.
- Theme selector.
- Language selector.
- Responsive sidebar controls.
- Relevant contextual actions.

Requirements:

- All labels localized.
- Correct RTL/LTR positioning.
- Responsive layout.
- Accessible dropdowns.
- Smooth hover and open/close transitions.
- No hardcoded page names.
- Page title and breadcrumb derived from route metadata.
- Avoid unnecessary visual clutter.
- Use the same design tokens as the rest of the application.

The header must work with both PrimarySidebar and SecondarySidebar.

---

# 20. Authentication Layout

Authentication pages must use a centered, two-part composition.

The main authentication card must be centered in the viewport.

There must be two visual sections:

1. Brand/marketing panel.
2. Authentication form panel.

In RTL:

- Brand panel is on the right.
- Form panel is on the left.

In LTR:

- Brand panel is on the left.
- Form panel is on the right.

The brand panel may contain:

- ROOXEL identity.
- Brand slogan.
- Short product description.
- Supporting visual or illustration.
- Brand icon.
- Key product benefits.
- Configurable content.

The form panel must support:

- Login.
- Registration.
- Forgot password.
- Reset password.
- Email verification.
- OTP/MFA.
- OAuth completion when supported.

The form must remain centered and readable.

Requirements:

- Responsive on mobile.
- Rounded card corners.
- Consistent spacing.
- Appropriate shadow and border.
- Light and dark themes.
- RTL/LTR adaptation.
- Localized form labels and errors.
- Accessible form controls.
- Skeleton/loading states.
- No fake authentication behavior.

Do not hardcode the brand panel's content in every authentication page. Keep it reusable and configurable.

---

# 21. OTP Verification UI

Use the following sample as the OTP interaction and visual reference.

Important: the demo code below uses a hardcoded test value. **Never use a hardcoded OTP code in production.**

```tsx
"use client";

import { useEffect, useState } from "react";

import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";

import { cn } from "@/lib/utils";

type Status =
  | "idle"
  | "checking"
  | "success"
  | "error";

export function OTPReference() {
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    if (code.length < 6) return;

    setStatus("checking");
  }, [code]);

  const handleChange = (next: string) => {
    setCode(normalizeDigits(next));

    if (next.length < 6) {
      setStatus("idle");
    }
  };

  const slotClassName = cn(
    "size-10 text-base font-medium transition-colors",
    status === "success" &&
      "border-teal-400 text-teal-400",
    status === "error" &&
      "border-destructive text-destructive",
  );

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <div className="flex flex-col items-center gap-1 text-center">
        <p className="text-sm font-medium">
          Two step verification
        </p>

        <p className="text-xs text-muted-foreground">
          Enter the verification code.
        </p>
      </div>

      <InputOTP
        maxLength={6}
        value={code}
        onChange={handleChange}
        disabled={status === "checking" || status === "success"}
        aria-label="Authenticator code"
        aria-invalid={status === "error"}
      >
        <InputOTPGroup>
          {[0, 1, 2].map((index) => (
            <InputOTPSlot
              key={index}
              index={index}
              className={slotClassName}
            />
          ))}
        </InputOTPGroup>

        <InputOTPSeparator />

        <InputOTPGroup>
          {[3, 4, 5].map((index) => (
            <InputOTPSlot
              key={index}
              index={index}
              className={slotClassName}
            />
          ))}
        </InputOTPGroup>
      </InputOTP>

      <div
        className="flex h-5 items-center gap-1.5 text-sm"
        aria-live="polite"
      >
        {status === "checking" && (
          <>
            <AppIcon
              name="refresh"
              className="size-4 animate-spin"
            />
            <span className="text-muted-foreground">
              Checking code
            </span>
          </>
        )}

        {status === "success" && (
          <>
            <AppIcon
              name="check-circle"
              className="size-4 text-teal-400"
            />
            <span>Device verified</span>
          </>
        )}

        {status === "error" && (
          <>
            <AppIcon
              name="close-circle"
              className="size-4 text-destructive"
            />
            <span className="text-destructive">
              That code did not match
            </span>
          </>
        )}
      </div>
    </div>
  );
}
```

The production OTP flow must:

- Submit to the real backend.
- Use the actual backend OTP contract.
- Never compare against a hardcoded code.
- Support localized messages.
- Normalize Persian and Arabic digits.
- Support keyboard navigation.
- Support paste.
- Support auto-focus.
- Support resend behavior only if the backend supports it.
- Show a loading state.
- Show success/error state only after the backend response.
- Handle expiration and retry limits.
- Avoid leaking OTP values into logs.

---

# 22. Drawer Design

All drawers must look like inset floating cards rather than panels glued to the viewport edge.

Use the uploaded shopping-cart drawer sample as the visual reference.

The intended style includes:

- Outer transparent overlay.
- Inset card.
- Margin from the viewport edges.
- Rounded corners.
- Border.
- Shadow.
- Internal padding.
- Scrollable content.
- Clear header and footer.
- Smooth entrance and exit.
- Responsive width.
- RTL/LTR support.

Reference layout:

```tsx
<Drawer>
  <DrawerTrigger>
    <Button variant="outline">
      Open drawer
    </Button>
  </DrawerTrigger>

  <DrawerContent
    className="
      m-0
      border-0
      bg-transparent
      shadow-none
      data-[swipe-axis=x]:sm:[--drawer-content-width:39rem]
      **:data-[slot=drawer-content]:m-4
      **:data-[slot=drawer-content]:rounded-2xl
      **:data-[slot=drawer-content]:border
      **:data-[slot=drawer-content]:bg-popover
      **:data-[slot=drawer-content]:shadow-2xl
    "
  >
    <DrawerHeader className="flex-row items-center justify-between border-b p-6">
      <DrawerTitle>
        Drawer title
      </DrawerTitle>

      <DrawerClose>
        <Button variant="ghost" size="icon">
          <AppIcon name="close" />
        </Button>
      </DrawerClose>
    </DrawerHeader>

    <ScrollArea className="min-h-0 flex-1">
      <div className="flex flex-col gap-6 p-6">
        {/* Real module content */}
      </div>
    </ScrollArea>

    <DrawerFooter className="border-t p-6">
      <Button className="w-full">
        Confirm
      </Button>
    </DrawerFooter>
  </DrawerContent>
</Drawer>
```

Adapt the sample to the installed drawer library and its actual API.

Do not use fake shopping-cart data in the Identity Panel. The reference is about the drawer layout and interaction pattern.

---

# 23. Cookie Consent

On the first visit, display a cookie-consent alert.

Position:

- LTR: bottom-right.
- RTL: bottom-left.

It must look like a compact, polished alert card.

Include:

- A Solar icon.
- Title.
- Short explanation.
- Accept button.
- Reject button.
- Optional details link if an actual cookie policy exists.

Requirements:

- Localized.
- Responsive.
- Animated entry and exit.
- Correct RTL/LTR alignment.
- Accessible.
- Persist the user's choice.
- Do not run optional analytics or tracking before consent.
- Distinguish essential cookies from optional cookies.
- Do not interpret rejecting optional cookies as rejecting essential security/session cookies.

The consent UI must not repeatedly appear after a valid preference has been stored.

---

# 24. Loading UI and Skeleton System

Create a consistent loading system.

All major page and section loading states must use Skeleton components rather than generic full-page spinners.

The default Persian loading text must be:

`در حال بارگزاری ...`

English:

`Loading...`

Translate the loading message into all supported locales.

Create reusable loading components for:

- Dashboard.
- Authentication.
- Profile.
- Account.
- Security.
- Sessions.
- Settings.
- Notifications.
- Forms.
- Tables.
- Cards.
- Drawers.
- Sidebar content.
- Page transitions.

Use the following skeleton sample as the design reference:

```tsx
import { Skeleton } from "@/components/ui/skeleton";

const bars = [
  42, 64, 50, 78, 58, 88,
  70, 94, 62, 80, 54, 72,
];

export function SkeletonReference() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard"
      className="flex w-full max-w-2xl flex-col gap-4"
    >
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="flex flex-col gap-3 rounded-lg border border-border bg-background p-4"
          >
            <div className="flex items-center justify-between">
              <Skeleton className="h-3 w-16 motion-reduce:animate-none" />
              <Skeleton className="size-6 rounded-md motion-reduce:animate-none" />
            </div>

            <Skeleton className="h-6 w-20 motion-reduce:animate-none" />

            <Skeleton className="h-3 w-24 motion-reduce:animate-none" />
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-border bg-background p-4">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-32 motion-reduce:animate-none" />
            <Skeleton className="h-3 w-48 motion-reduce:animate-none" />
          </div>

          <Skeleton className="h-8 w-24 motion-reduce:animate-none" />
        </div>

        <div className="flex h-40 items-end gap-2">
          {bars.map((height, index) => (
            <Skeleton
              key={index}
              className="flex-1 rounded-t-sm rounded-b-none motion-reduce:animate-none"
              style={{ height: `${height}%` }}
            />
          ))}
        </div>

        <div className="mt-3 flex justify-between">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton
              key={index}
              className="h-2.5 w-8 motion-reduce:animate-none"
            />
          ))}
        </div>
      </div>

      <span className="sr-only">
        Loading dashboard...
      </span>
    </div>
  );
}
```

Implement actual skeleton layouts that resemble their corresponding pages.

Do not use the same generic skeleton for every page.

Use:

- `loading.tsx` for route-level loading.
- Suspense fallbacks for appropriate asynchronous sections.
- Skeleton components for cards, lists, forms, and dashboards.
- Accessible status announcements.
- Reduced-motion support.

---

# 25. SEO and Structured Data

Every relevant module must have:

```text
seo/
├── metadata/
└── schemas/
```

Metadata must be generated dynamically based on the selected locale.

Include:

- Localized title.
- Localized description.
- Canonical URL.
- Open Graph.
- Twitter metadata.
- Localized alternates.
- `hreflang`.
- Appropriate robots directives.
- Structured data where relevant.

Important: authenticated private pages must not be indexed.

Use appropriate metadata for:

- Public company pages.
- Contact pages.
- Login and registration pages.
- Relevant public product pages.

Do not invent company contact details.

Use the actual ROOXEL brand information available in the repository and documentation.

## 25.1 Configurable domain

The current primary domain must default to:

`https://rooxel.space`

Define it using:

```env
NEXT_PUBLIC_SITE_URL=https://rooxel.space
```

Do not hardcode the production domain throughout the application.

If the domain changes later, the environment variable must be sufficient to update generated canonical URLs and metadata.

## 25.2 Sitemap, robots, and manifest

Implement:

- `src/app/sitemap.ts`
- `src/app/robots.ts`
- `src/app/manifest.ts`

Requirements:

- Correct production URLs.
- Localized URLs where appropriate.
- No private/authenticated URLs in the sitemap.
- Correct robots policy.
- Correct PWA manifest.
- Valid metadata icons.
- No fabricated pages.

---

# 26. PWA

Create a proper PWA manifest and configure the application for installation where supported.

Requirements:

- Application name.
- Short name.
- Description.
- Theme color.
- Background color.
- Display mode.
- Icons using actual available image assets.
- Appropriate start URL.
- Correct locale behavior.

Offline behavior must be safe.

Do not cache:

- Access tokens.
- Refresh tokens.
- Private account data.
- Sensitive API responses.
- Authenticated pages containing private information.

If offline caching is implemented, explicitly define the cache strategy and exclusions.

---

# 27. SEO-Aware Route and Language Switching

Language switching must preserve the current logical route.

Example:

```text
/fa/داشبورد
/en/dashboard
/de/dashboard
/ar/لوحة-التحكم
```

The exact translated paths must match the route configuration.

Requirements:

- Preserve dynamic IDs and slugs.
- Avoid switching every user to the homepage.
- Do not generate broken paths.
- Do not create duplicate canonical URLs.
- Ensure each language has appropriate metadata.
- Ensure `hreflang` points to the correct localized version.
- Use English fallback slugs when a locale does not have a supported translated pathname.

---

# 28. Form and Validation UX

All forms must have consistent behavior.

Requirements:

- Yup schemas.
- Localized error messages.
- Accessible labels.
- Input descriptions.
- Field-level loading states where necessary.
- Disabled submit buttons during submission.
- Prevent duplicate submissions.
- Clear server-side validation errors.
- Smooth animated error labels.
- Correct focus handling.
- Correct keyboard behavior.
- Persian digit normalization.
- No fake success states.

Validation errors should animate from behind or below the associated field with a subtle opacity and position transition.

Avoid large layout jumps.

---

# 29. Application Layout and Responsive Design

The application must be responsive across:

- Large desktop.
- Standard desktop.
- Tablet.
- Mobile.
- Small mobile.

Test both RTL and LTR.

Use CSS logical properties:

- `ms-*`
- `me-*`
- `ps-*`
- `pe-*`
- `start-*`
- `end-*`

Avoid assuming that left always means start and right always means end.

Every major UI component must be tested in both directions.

Check:

- Sidebar.
- Header.
- Breadcrumb.
- Drawers.
- Dropdowns.
- Toasts.
- Cookie consent.
- Auth layout.
- Forms.
- OTP.
- Cards.
- Dialogs.
- Tables.
- Notifications.

---

# 30. Testing Architecture

Use the root `tests/` directory for application-level and integration tests.

Each module must have its own `test/` directory.

Do not use `__tests__` for new tests.

Test at least:

### App Router
- Correct route resolution.
- Not found.
- Error boundaries.
- Loading states.
- Public route access.
- Protected route handling.

### Localization
- All 16 locales.
- Persian default.
- RTL/LTR.
- `az` versus `az-IR`.
- Kurdish script.
- Localized pathnames.
- Language switching.
- Translation parity.

### Authentication
- Login.
- Registration.
- Password recovery.
- Session expiration.
- Logout.
- Invalid credentials.
- Missing backend.
- Backend unavailable.
- Callback URL validation.

### API
- Server-only environment handling.
- No exposed backend URL.
- No direct external API calls from Client Components.
- Timeout behavior.
- Error normalization.
- Refresh coordination.
- Missing `MAIN_API_SERVER`.

### UI
- Sidebar selection.
- Sidebar collapse.
- Mobile sidebar.
- Breadcrumbs.
- Toast queue.
- Toast hover pause.
- Toast dismissal.
- Drag dismissal.
- Cookie consent.
- Theme switching.
- Loading skeletons.
- OTP states.
- Drawers.

### Localization utilities
- Jalali date formatting.
- Persian digit normalization.
- Locale number formatting.
- Persian price formatting.
- Yup validation.

### SEO and PWA
- Metadata.
- Canonical URLs.
- Alternates.
- Sitemap.
- Robots.
- Manifest.

Use Playwright for E2E tests if the existing project supports it or if it can be introduced safely.

Never claim E2E verification unless the tests were actually executed.

---

# 31. Documentation and Agent Instructions — Mandatory Full Rewrite

This requirement is as important as the implementation.

You must comprehensively rewrite the project's:

- `AGENTS.md`
- `README.md`

Do not merely append a few paragraphs to existing documents.

## 31.1 AGENTS.md

The new `AGENTS.md` must be a permanent, comprehensive engineering instruction manual for the Identity Panel.

It must explain:

1. Project scope.
2. Project purpose.
3. Next.js architecture.
4. App Router conventions.
5. Module architecture.
6. Directory naming conventions.
7. `next-intl` localization rules.
8. All supported locales.
9. RTL/LTR behavior.
10. Route localization conventions.
11. Auth.js authentication rules.
12. Main API integration.
13. Server-only environment variables.
14. Security requirements.
15. Connectivity behavior.
16. Theme system.
17. Solar icon registry.
18. Typography.
19. Shared localization utilities.
20. Component architecture.
21. Motion standards.
22. Toast and alert conventions.
23. Sidebar and header architecture.
24. Auth layout conventions.
25. Loading and skeleton conventions.
26. SEO requirements.
27. PWA requirements.
28. Testing requirements.
29. Documentation requirements.
30. Versioning requirements.
31. File cleanup policy.
32. Repository safety rules.
33. Required verification commands.
34. Final reporting format.

An agent opening the project must understand the architecture and constraints without needing to manually select skills or guess how the project is organized.

## 31.2 README.md

Rewrite the README as a complete developer guide.

Include:

- ROOXEL Identity Panel overview.
- Project purpose.
- Current version.
- Technology stack.
- Architecture overview.
- Directory tree.
- Installation.
- Environment variables.
- Development commands.
- Production build.
- Testing.
- Linting.
- Type checking.
- Localization.
- Theme configuration.
- Authentication architecture.
- Backend API integration.
- SEO and PWA.
- Icon registry.
- Font configuration.
- Testing structure.
- Troubleshooting.
- Known external dependencies.
- Contribution conventions.

The README must describe what is actually implemented.

Do not document planned features as completed.

## 31.3 Other documentation

Synchronize:

- `CHANGELOG.md`
- Architecture documentation.
- Module architecture documentation.
- API integration documentation.
- Authentication documentation.
- Localization and design system documentation.
- Environment configuration documentation.
- SEO documentation.
- Testing documentation.
- Solar Icons documentation.
- ADR index.
- Relevant ADRs.

Preserve historical ADRs and migration history.

Create new ADRs for significant architectural decisions where appropriate.

Verify all internal Markdown links.

---

# 32. Versioning

The required baseline version is:

`1.1.0`

First inspect the actual version in `package.json`.

Never downgrade a version that is already higher.

Use Semantic Versioning:

- PATCH: backward-compatible bug fixes and small corrections.
- MINOR: backward-compatible feature additions.
- MAJOR: breaking changes.

Update version metadata consistently in:

- `package.json`
- `README.md`
- `CHANGELOG.md`
- Any other authoritative version file.

The user expects careful version tracking, including feature-level changes.

However, do not increment the version for every individual file write or every intermediate edit during one unfinished implementation task.

Use one coherent release increment for the completed implementation milestone, and explain the versioning decision.

Do not create inconsistent version numbers across project documents.

---

# 33. Implementation Phases

Execute the work in this order.

## Phase 1 — Repository Audit

- Inspect the complete repository.
- Read project instructions.
- Inspect package versions.
- Inspect all current modules.
- Inspect App Router.
- Inspect localization.
- Inspect authentication.
- Inspect API integration.
- Inspect styles and themes.
- Inspect icon usage.
- Inspect tests.
- Inspect documentation.
- Identify outdated Vite/React Router code.
- Identify broken or duplicated architecture.
- Produce an internal implementation plan.

Do not stop after this phase.

## Phase 2 — Framework and Routing

- Verify Next.js version.
- Complete App Router architecture.
- Remove remaining active React Router dependencies and usage safely.
- Complete next-intl integration.
- Complete all locale definitions.
- Complete localized routes.
- Implement correct request interception.
- Verify public and protected routes.

## Phase 3 — Authentication and Backend

- Implement Auth.js.
- Inspect actual backend contracts.
- Implement server-only API client.
- Configure `MAIN_API_SERVER`.
- Remove rewrite-based proxy architecture.
- Secure session handling.
- Implement connectivity behavior.
- Ensure public/auth pages remain available without backend connectivity.

## Phase 4 — Core Design System

- Organize global CSS.
- Complete theme tokens.
- Set Light as default.
- Set Blue as default primary.
- Implement the five accent presets.
- Implement Solar Icons registry.
- Configure local fonts.
- Implement motion standards.

## Phase 5 — Shared UI Components

Implement and verify:

- Alerts.
- Toasts.
- Notification stack.
- Cookie consent.
- Skeletons.
- OTP.
- Breadcrumbs.
- Drawers.
- Dropdowns.
- Shared form components.

Use the embedded sample implementations as the reference.

## Phase 6 — Application Layouts

- Implement dashboard shell.
- Implement PrimarySidebar.
- Implement SecondarySidebar.
- Implement MainHeader.
- Implement mobile navigation.
- Implement authentication layout.
- Implement responsive behavior.
- Verify RTL/LTR.

## Phase 7 — Shared Utilities

- Jalali date-time.
- Persian digits.
- Locale number formatter.
- Persian price formatter.
- Favicon utilities.
- Yup validation.

## Phase 8 — SEO and PWA

- Metadata.
- Schemas.
- Canonical URLs.
- Localized alternates.
- Sitemap.
- Robots.
- Manifest.
- Safe offline behavior.

## Phase 9 — Testing

- Unit tests.
- Component tests.
- Integration tests.
- E2E tests where available.
- Build.
- Type checking.
- Lint.
- RTL/LTR verification.
- Responsive verification.
- Security review.

## Phase 10 — Documentation and Versioning

- Rewrite `AGENTS.md`.
- Rewrite `README.md`.
- Update changelog.
- Update ADRs.
- Update technical documentation.
- Update environment examples.
- Synchronize version numbers.

---

# 34. Final Verification

Before completing the task, run all applicable project commands.

At minimum, inspect and execute the appropriate equivalents of:

```bash
npm run typecheck
npm run lint
npm run icons:check
npm run test
npm run build
```

If a command does not exist, do not silently pretend it passed. Determine whether it should be added and implement it where appropriate.

Verify:

- Production build.
- TypeScript.
- Lint.
- Tests.
- App Router.
- Localization.
- RTL/LTR.
- Missing backend behavior.
- Authentication behavior.
- Public pages.
- SEO.
- PWA.
- Responsive layouts.
- Solar icon compliance.
- Documentation links.

Do not report an unexecuted command as successful.

---

# 35. Final Engineering Report

At the end, provide a detailed report with these exact status categories:

- **COMPLETED & VERIFIED**
- **IMPLEMENTED — NOT FULLY VERIFIED**
- **BLOCKED BY EXTERNAL DEPENDENCY**
- **NOT IMPLEMENTED**
- **INTENTIONALLY DEFERRED**

The report must include:

1. Summary of the migration and implementation.
2. Actual final architecture.
3. Directory structure changes.
4. Important files added.
5. Important files modified.
6. Files removed and the justification for each removal.
7. Authentication status.
8. API integration status.
9. Localization status.
10. RTL/LTR status.
11. Theme and design system status.
12. Solar icon status.
13. Sidebar and header status.
14. Toast and notification status.
15. Skeleton and loading status.
16. SEO and PWA status.
17. Test results.
18. Build results.
19. Security verification.
20. Known limitations.
21. External backend requirements.
22. Remaining technical debt.
23. Final version number.

Do not use vague claims such as "everything is done" without evidence.

---

# 36. Final Non-Negotiable Checklist

Before declaring completion, verify all of the following:

- [ ] Project scope limited to `05-frontend/identity-panel/`.
- [ ] Actual repository inspected before changes.
- [ ] Next.js App Router is the only active routing architecture.
- [ ] No active React Router architecture remains.
- [ ] `next-intl` is the localization solution.
- [ ] Persian is the default locale.
- [ ] All 16 locales are configured.
- [ ] Kurdish uses Persian-Arabic script.
- [ ] `az` and `az-IR` are separate locales.
- [ ] RTL/LTR works throughout the application.
- [ ] Localized SEO-friendly routes work.
- [ ] Language switching preserves the current route.
- [ ] Auth.js manages authentication sessions.
- [ ] Backend tokens are not exposed to browser JavaScript.
- [ ] `MAIN_API_SERVER` is server-only.
- [ ] No rewrite-based backend proxy architecture exists.
- [ ] Public and auth pages render without a backend server.
- [ ] Offline status appears in the top bar.
- [ ] VPN messaging does not falsely claim detection.
- [ ] Server Components handle initial API reads.
- [ ] Theme default is Light.
- [ ] Primary accent default is Blue.
- [ ] All five ROOXEL accent presets work.
- [ ] Solar Icons are used instead of Lucide.
- [ ] Icon registry is centralized.
- [ ] Next.js local fonts are configured correctly.
- [ ] Jalali date utility exists.
- [ ] Persian digit normalization exists.
- [ ] Locale number formatting exists.
- [ ] Persian price formatting exists.
- [ ] Yup validation is centralized.
- [ ] Animated field errors work.
- [ ] Global alerts work.
- [ ] Toasts support progress, hover pause, and drag dismissal.
- [ ] Notifications support stacked and expanded states.
- [ ] Breadcrumbs are route-aware and localized.
- [ ] PrimarySidebar and SecondarySidebar are separate.
- [ ] Sidebar active states derive from the route.
- [ ] Sidebar supports close, hover, collapse, and mobile behavior.
- [ ] MainHeader is responsive and localized.
- [ ] Authentication layout is centered and direction-aware.
- [ ] Drawers use inset floating-card styling.
- [ ] OTP uses real backend verification.
- [ ] Cookie consent supports accept and reject.
- [ ] Skeleton loading is implemented across major sections.
- [ ] Loading text is localized.
- [ ] SEO metadata and schemas exist for relevant modules.
- [ ] Sitemap exists.
- [ ] Robots exists.
- [ ] PWA manifest exists.
- [ ] Private pages are excluded from indexing.
- [ ] Tests use the root `tests/` and module-local `test/` conventions.
- [ ] `AGENTS.md` is comprehensively rewritten.
- [ ] `README.md` is comprehensively rewritten.
- [ ] Changelog and ADRs are synchronized.
- [ ] Version numbers are synchronized.
- [ ] Build, lint, typecheck, and tests are actually verified.

**Start by auditing the existing repository. Then implement the complete system. Do not stop at a proposal, a checklist, a design mockup, or a partial migration.**