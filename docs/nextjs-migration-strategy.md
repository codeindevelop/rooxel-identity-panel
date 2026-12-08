# Vite-to-Next.js App Router Migration Strategy & Execution Record

This document defines the architectural plan, completed migration deliverables, preserved functionality, and remaining follow-up items for migrating ROOXEL Identity Panel from **Vite 8 + React Router 8** to **Next.js App Router**.

> **Status:** **Executed on Next.js `16.5.1` (Turbopack).** Vite runtime artifacts and React Router have been removed; verification checks (`typecheck`, `lint`, `icons:check`, `test`, `next build`, and SSR/HTTP smoke tests) passed.

---

## 1. Executed Target Architecture

- **Framework:** **Next.js `16.5.1` (App Router, Turbopack)** paired with React `19.3.1` and `@next/eslint-plugin-next` `16.5.1`.
- **TypeScript:** Unified strict `tsconfig.json` (`strict: true`, `noUnusedLocals`, `noUnusedParameters`, `next` TS plugin, and all 12 path aliases mirrored in `vitest.config.ts`).
- **Rendering & Client Boundaries:**
  - Server Components by default in `src/app/` (`layout.tsx`, `page.tsx`, `loading.tsx`, `not-found.tsx`, route groups).
  - Explicit `'use client';` boundaries pushed to interactive leaves, layouts, providers (`src/providers/`), client hooks (`src/modules/*/hooks/`), contexts, and RHF forms.
- **Preserved Modular Structure:** Business logic, API wrappers, hooks, schemas, components, and views remain inside `src/modules/<feature>/`. `src/app/` contains only Next.js route entry points, route groups, layouts, loading/error/not-found boundaries, and metadata.

---

## 2. Functionality Preservation Verification

- **Routes & Views:** All auth, panel, placeholder, and HTTP error routes (`/signin`, `/signup`, `/verify-email`, `/forgot-password`, `/reset-password`, `/mfa-setup`, `/auth/oauth/callback`, `/dashboard`, `/profile`, `/account`, `/security`, `/sessions`, `/settings`, `/notifications`, `/activity`, `/devices`, `/api-keys`, `/team`, and `400..503`) build as App Router routes delegating directly to `src/modules/<feature>/views/*` or `ErrorPage` / `ComingSoon`.
- **Layouts & Navigation:** `AuthLayout`, `MainLayout` (two-layer `PrimarySidebar` + `SecondarySidebar` + `MobileSidebar` + `MainHeader`), `PublicLayout`, and `routeRegistry` metadata preserved; navigation migrated to `next/link` and `next/navigation`.
- **Redirect Alignment:** `ProtectedRoute` and `PublicOnlyRoute` standardized on `?callbackUrl=` filtered by `sanitizeCallbackUrl()` (`src/lib/navigation/redirect.ts`).
- **Localization & Theme Anti-Flicker:** Persian (`fa`, `dir="rtl"`) established as the strict default without `'navigator'` override; explicit `rooxel-locale` choices protected against stale `user.locale` hydration; CSS `@font-face` (`src/styles/fonts.css`) and `#rooxel-prehydration` in `src/app/layout.tsx` eliminate initial theme/RTL/font flicker.
- **Env & Proxy:** `VITE_*` replaced with `NEXT_PUBLIC_*` (`src/config/env.ts`, `.env.example`) plus server-only `API_PROXY_TARGET` consumed by `next.config.ts` `rewrites()`.
- **Vite Cleanup:** Removed `vite.config.ts`, `vite.config.js`, `index.html`, `src/main.tsx`, `src/vite-env.d.ts`, `tsconfig.app.json`, `tsconfig.node.json`, plus dependencies `vite`, `react-router`, `@tailwindcss/vite`, and `eslint-plugin-react-refresh`.

---

## 3. Remaining Follow-Up Items (Outside Migration Scope)

1. **Yekan Bakh Font Assets:** Bundle licensed Yekan Bakh font files for `[dir="rtl"]` headings (`--font-heading`) once assets are provided.
2. **ROOXEL Brand Palette Tokens:** Map `#D1FB14`, `#01F7D8`, `#0E0E10`, `#398BFE`, `#FFC000` into `src/styles/globals.css` if a dedicated design-token update is requested.
3. **`HttpOnly` Cookie Session BFF:** Migrate `useAuthStore` token persistence from `localStorage` (`rooxel-auth`) only after ROOXEL Main API / BFF cookie contracts are finalized and coordinated with the backend.
4. **Module Test Expansion & E2E:** Add dedicated test suites for `dashboard`, `account`, `security`, `sessions`, `settings`, and `notifications`, plus Playwright browser E2E checks against a live staging backend.
