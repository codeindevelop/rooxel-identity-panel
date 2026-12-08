# ADR-0006: Execution of Next.js 16 App Router Migration, Persian Default & Anti-Flicker Pre-Hydration

- **Status:** Accepted & Implemented
- **Relates to / Executes:** [ADR-0001](ADR-0001-nextjs-app-router-target.md), [ADR-0004](ADR-0004-persian-default-locale-and-rtl.md)
- **Scope:** Entire ROOXEL Identity Panel runtime (`src/app/`, `src/providers/`, `src/routes/`, `src/i18n/`, `src/config/`, `next.config.ts`)

## Context

Following governance establishment in `ADR-0001` through `ADR-0005`, the Vite 8 + React Router 8 single-page runtime exhibited two structural gaps and one deferred architecture transition:
1. Initial client boot waited for JavaScript hydration before setting `.dark`, `.reduced-motion`, `<html lang dir>`, and `@font-face` font loading.
2. `src/i18n/index.ts` defaulted to `'en'` with `'navigator'` browser detection, and `LocaleProvider` unconditionally overwrote active client language when `user.locale` differed.
3. `ProtectedRoute` passed router state (`state.from`) while `SignInView` read `?callbackUrl=`.

## Decision

1. **Adopt Next.js `16.5.1` (App Router, Turbopack):** Replaced React Router 8 (`AppRouter.tsx`) and Vite runtime (`vite.config.*`, `index.html`, `src/main.tsx`) with Next.js App Router segments under `src/app/` (`(auth)/(guest)`, `(auth)`, `(panel)`, `(errors)`, plus `loading.tsx`, `error.tsx`, `not-found.tsx`, `page.tsx`), delegating strictly to `src/modules/<feature>/views/`.
2. **Pre-Hydration Anti-Flicker & CSS Font Delivery:** Rendered `<html lang="fa" dir="rtl" suppressHydrationWarning>` in `src/app/layout.tsx`, moved local `@font-face` declarations into `src/styles/fonts.css`, and added synchronous `#rooxel-prehydration` before paint to restore `rooxel-ui` (`.dark`, `colorScheme`, `.reduced-motion`) and `rooxel-locale` (`lang`, `dir`).
3. **Strict Persian (`fa`) Default & Precedence:** Configured `DEFAULT_LOCALE = 'fa'`, `lng: 'fa'`, `fallbackLng: 'fa'`, and `detection.order: ['localStorage']` (removing `'navigator'`), while ensuring `LocaleProvider` never overrides an explicit stored `rooxel-locale` preference with initial `user.locale` payloads.
4. **Sanitized Redirects & Env Separation:** Standardized `?callbackUrl=` flows through `sanitizeCallbackUrl()` (`src/lib/navigation/redirect.ts`) and migrated env variables from `VITE_*` to static `process.env.NEXT_PUBLIC_*` alongside server-only `API_PROXY_TARGET` in `next.config.ts` `rewrites()`.
5. **Preserved Backend Contract Compatibility:** Retained `localStorage`-backed Bearer token session handling in `useAuthStore` until backend `HttpOnly` cookie / BFF session contracts are delivered externally.

## Consequences

- **Positive:** Eliminates initial dark/RTL/font FOUT, aligns all route groups and error boundaries with Next.js App Router RSC defaults, prevents open-redirect callback URLs, removes competing Vite/React Router runtimes, and delivers Persian (`fa`) RTL by default.
- **Follow-Up Backlog:** Bundle Yekan Bakh heading font assets, evaluate ROOXEL brand palette token wiring in `src/styles/globals.css`, coordinate future `HttpOnly` cookie session support with ROOXEL Main API, and expand unit/E2E coverage for panel modules.
