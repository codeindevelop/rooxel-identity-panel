# ROOXEL Identity Panel — Agent Instructions

> **Canonical Frontend Governance for the ROOXEL Identity Panel Repository**
> All work in this repository is strictly **frontend-only**. The application runs on **Next.js App Router** (`16.5.1`) with React `19.3.1` and strict TypeScript, preserves existing feature-oriented module ownership, and never fabricates backend capabilities.

---

## 1. Mission, Lifecycle State & Execution Boundary

- **Project Identity:** ROOXEL Identity Panel (`identity-panel` in `package.json`), the standalone frontend application for authentication, identity administration, profile management, active session control, security settings, and 15-language localization.
- **Repository Boundary:** Resolve all paths from the repository root (`AGENTS.md`, `README.md`, `package.json`, `next.config.ts`, `vitest.config.ts`, `src/`, `public/`, `docs/`, `CHANGELOG.md`). Do **not** assume a parent monorepo path such as `05-frontend/identity-panel/` or access to sibling repositories.
- **Frontend-Only Ownership:** This repository owns frontend UI, client state, routing, validation, localization, and typed API consumption. It does **not** own ROOXEL Main API or any backend service, database schema, migration, seeder, token issuer, or infrastructure stack.
- **Active Runtime Stack:**
  - **Framework:** **Next.js `16.5.1` (App Router, Turbopack)**, React `19.3.1`, TypeScript `~6.0.3` (`strict: true`).
  - **Data & State:** TanStack Query `5.108.6` (server state), Zustand `5.1.0` (client state), React Hook Form `7.93.0` + Zod `4.6.7`.
  - **UI, Styling & Icons:** Tailwind CSS `4` (`@tailwindcss/postcss`), shadcn/ui (`src/core/ui/`), `tw-animate-css`, Sonner, Solar Icons V2 (`@solar-icons/react` `2.8.0`).
  - **i18n & Fonts:** `i18next` `27.2.11` (15 locales, Persian `fa` default + RTL/LTR), CSS `@font-face` (`Estedad Variable` for RTL & `SF UI Display` for LTR).
  - **Testing & Lint:** Vitest `5.1.2` + jsdom (`vitest.config.ts`), ESLint `10.15.0` (`@next/eslint-plugin-next` + `solar-icons/convention`), `scripts/validate-solar-icons.js`.
- **Vite Removal Status:** Vite runtime entry points (`vite.config.*`, `index.html`, `src/main.tsx`), `react-router`, and `VITE_*` variables have been removed. Do not reintroduce Vite or a competing router alongside Next.js App Router.

---

## 2. Canonical Directory Structure

```text
src/
├── app/                   # Next.js App Router entry points ONLY (layout.tsx, loading.tsx, error.tsx, not-found.tsx, page.tsx, (auth), (panel), (errors))
├── config/                # Typed Zod-validated client environment (env.ts using static NEXT_PUBLIC_*)
├── core/                  # Shared frontend infrastructure
│   ├── assets/            # CSS entry (css/index.css) & bundled fonts (estedad, sf-ui)
│   ├── fonts/             # Font definitions, FontProvider, font-context.ts ('use client')
│   ├── hooks/             # Reusable client hooks (use-local-storage, use-media-query)
│   ├── icons/             # Solar Icons V2 registry, SolarIconMap, SolarProvider, brand marks
│   ├── pages/             # Shared HTTP error pages (400..503) & ComingSoon
│   ├── ui/                # Canonical shadcn/ui primitives (never src/components/ui)
│   └── utils/             # Shared utilities (cn.ts)
├── i18n/                  # i18next bootstrap (default 'fa', no browser override) + 15 locale JSON bundles
├── layouts/               # AuthLayout, MainLayout (two-layer sidebar), PublicLayout ('use client')
├── lib/
│   ├── api/               # Centralized HTTP transport, single-flight refresh, ApiError
│   ├── navigation/        # Safe callbackUrl sanitization (redirect.ts)
│   └── query/             # Single QueryClient factory and centralized queryKeys
├── modules/               # Self-contained feature modules (domain ownership)
├── providers/             # Root Next.js client providers (AppProviders, ThemeProvider, LocaleProvider)
├── routes/                # Route registry metadata (registry.ts, core.routes.tsx) + Next.js client guards (guards.tsx)
├── store/                 # Global client Zustand stores (auth, ui, notifications)
├── styles/                # Tailwind v4 design tokens (globals.css) & @font-face declarations (fonts.css)
├── test/                  # Global Vitest + jsdom test setup (setup.ts)
└── __tests__/             # Cross-cutting alias/architecture verification tests
```

### App Router Boundary (`src/app/`)
- `src/app/` is reserved strictly for Next.js App Router entry points (`layout.tsx`, `page.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`, `metadata`, route groups).
- Page entry points in `src/app/` must delegate UI and interaction to feature views in `src/modules/<feature>/views/`.
- Never place business logic, API DTO mapping, or full feature implementations inside `src/app/`.
- Prefer **React Server Components** by default; push `'use client'` boundaries down to interactive leaves, browser-API consumers, TanStack Query/Zustand hooks, React contexts, and RHF forms. Views using `useSearchParams()` (e.g., `/signin`, `/signup`, `/verify-email`, `/forgot-password`, `/reset-password`, `/auth/oauth/callback`) must sit inside a `<Suspense>` boundary.

---

## 3. Feature-Oriented Module Architecture (MANDATORY)

Every business feature lives under `src/modules/<feature>/` using role-specific subdirectories. Only create or retain folders that have a meaningful purpose (never create empty placeholder files):

```text
src/modules/<feature>/
├── actions/      # Feature-owned application actions & cross-cutting orchestration
├── api/          # Feature-specific API operations delegating to centralized transport
├── components/   # Feature-scoped presentational & form UI components
├── constants/    # Feature constants, endpoint paths, static policies
├── hooks/        # Feature client hooks ('use client'), TanStack Query queries/mutations
├── lib/          # Cohesive internal feature libraries, normalizers, mappers
├── providers/    # Feature-owned React providers & context boundaries ('use client')
├── routes/       # Feature route metadata, navigation definitions, route helpers
├── store/        # Feature-owned client-side Zustand state
├── types/        # Zod schemas & TypeScript contracts
├── utils/        # Pure algorithmic helpers
├── views/        # Route-level view compositions (`*View.tsx`, 'use client') — SOLE page layer in modules
├── __tests__/    # Vitest unit & component tests (`vitest.config.ts` matches both `__tests__/` and `tests/`)
└── index.ts      # Controlled public module barrel
```

### Strict Module Rules
- **`views/` is the sole page-level directory inside feature modules.** Never introduce `src/modules/<feature>/pages/`.
- **Views stay thin:** Views compose feature hooks, forms, and subcomponents from `components/`. Never call raw `fetch` or `api` directly inside `.tsx` view or component files.
- **Clear module ownership:** Do not scatter one feature across unrelated global directories or duplicate existing capabilities. Avoid circular imports and cross-feature coupling (import via `@/modules/<other>` public barrel or shared `@/lib/*` / `@/core/*`).
- **RSC / Client Boundary Discipline:** Every module file defining React hooks (`useState`, `useEffect`, `useQuery`, `useMutation`, `useTranslation`), `React.createContext`, event handlers, or browser-only APIs must declare `'use client';` at the top so Next.js Turbopack never compiles client-only packages (such as `react-i18next`) into the Server Component bundle.

### Current Module Inventory (`src/modules/`)
- `auth`, `profile`, `dashboard`, `account`, `security`, `sessions`, `settings`, `notifications`. See [docs/module-architecture.md](docs/module-architecture.md) for current integration status.

---

## 4. State Management & Forms

- **Server State (TanStack Query v5):** Own all API data, caching, invalidation, refetching, and mutation lifecycles via the single `QueryClient` from `createQueryClient()` (`src/lib/query/query-client.ts`) created per client mount inside `AppProviders.tsx` and centralized keys in `src/lib/query/query-keys.ts`. Never duplicate API server data into Zustand.
- **Client State (Zustand v5):** Own strictly client-side state:
  - `src/store/ui.ts`: `theme`, `reducedMotion`, sidebar drawer/collapse state.
  - `src/store/notifications.ts`: local in-app notification center.
  - `src/store/auth.ts`: client session state & tokens (see Section 6 for security governance).
  - Feature stores (`auth-flow.store.ts`, `profile.store.ts`): multi-step wizard drafts and tab UI state.
- **Forms:** Use **React Hook Form + Zod** (`@hookform/resolvers`). Preserve existing validation rules and do not add competing form libraries.

---

## 5. API Integration Boundaries

- **External Backend Ownership:** Identity Panel consumes external ROOXEL Main API contracts (`src/lib/api/`). Never create backend endpoints, database schemas, ORMs, migrations, seeders, or fake authentication/API responses in this repository.
- **Centralized Transport (`src/lib/api/`):**
  - Environment-driven base URL via `@/config/env` (`apiBaseUrl`, default `/api`, proxied in Next.js `rewrites()` to server-only `API_PROXY_TARGET`). Never hardcode API hosts or URLs in components or modules.
  - Single-flight 401 refresh (`POST /auth/refresh` in `interceptors.ts`) with one replay and session expiration cleanup (`onSessionExpired()`).
  - Typed `ApiError` normalization (`errors.ts`) for NestJS `{ statusCode, message, error }` envelopes, network, timeout, abort, and parse failures.
- **Honesty Mandate:** Never simulate backend success, invent endpoints, or mark backend-pending workflows as operational. Existing backend-pending UI notices (`account` mutations, notification/privacy sync, unavailable security/activity endpoints) must remain honest.

---

## 6. Authentication & Frontend Security

- **Backend Authority:** Authentication, authorization, token issuance, and session validation belong exclusively to the backend. Never treat frontend route guards or permission-aware UI as authorization enforcement.
- **Client Redirect Safety:** `ProtectedRoute` (`src/routes/guards.tsx`) redirects unauthenticated visitors to `/signin?callbackUrl=<encoded>`, and `SignInView.tsx` / `OAuthCallbackView.tsx` / `PublicOnlyRoute` validate `callbackUrl` through `sanitizeCallbackUrl()` (`src/lib/navigation/redirect.ts`) to prevent open-redirect vulnerabilities (`https://`, `//`, `/\`).
- **Token Persistence Status (`useAuthStore`):** Because the verified external Main API contract returns Bearer token pairs in JSON, `src/store/auth.ts` continues storing `accessToken`, `refreshToken`, and `user` in `localStorage` (`rooxel-auth`), attached by `request.ts` as `Authorization: Bearer <accessToken>`. Migrating to `HttpOnly` cookie sessions requires coordinated backend cookie/BFF support and must not be fabricated client-side.
- **Environment Secrets:** Never expose server-only secrets via `NEXT_PUBLIC_*`. Never log tokens, credentials, or session expiry metadata to the console.

---

## 7. Localization, Persian Default, RTL & Typography

- **Supported 15 Locales:** `fa`, `en`, `de`, `fr`, `es`, `ar`, `ru`, `zh`, `ja`, `ko`, `hi`, `tr`, `az`, `ku`, `pt`. Every locale JSON under `src/i18n/locales/` must maintain **100% key parity** with real translations.
- **Persian Default & Persistence (`src/i18n/index.ts` & `src/providers/LocaleProvider.tsx`):**
  - **Persian (`fa`) is the canonical default locale** (`DEFAULT_LOCALE = 'fa'`, `lng: 'fa'`, `fallbackLng: 'fa'`).
  - `detection.order` is strictly `['localStorage']` (`rooxel-locale`) with **no `'navigator'` override**, so first-time visitors always land in Persian (`fa`, `dir="rtl"`), never silently switched to English.
  - `src/app/layout.tsx` renders `<html lang="fa" dir="rtl" suppressHydrationWarning>` and executes `#rooxel-prehydration` before paint to restore saved `rooxel-locale` / `rooxel-ui` preferences without RTL/LTR or theme flash.
  - `LocaleProvider.tsx` hydrates explicit local preferences on mount and prevents initial `user.locale` payloads from overwriting an explicit `rooxel-locale` choice (applying server locale changes only when no explicit client choice exists or `user.locale` mutates mid-session).
- **RTL Languages:** `fa`, `ar`, `ku`. Direction comes strictly from `getLocaleDirection(locale)`, applied at `document.documentElement.dir` / `lang` and throughout layouts using CSS logical properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `border-e`).
- **Typography:**
  - `src/styles/fonts.css` loads `@font-face` rules for `Estedad Variable` (`Estedad[KSHD,wght].woff2`, RTL) and `SF UI Display` (`.woff` / `.otf`, weights `100..900`, LTR) at CSS level for zero-FOUT SSR delivery.
  - *Asset gap:* **Yekan Bakh** heading font files remain unbundled; `--font-heading` in `[dir="rtl"]` continues using `'Estedad Variable'` until licensed Yekan Bakh assets are added.

---

## 8. Design System, Themes, Icons, Connectivity & Motion

- **ROOXEL Brand Identity:** **ROOXEL** — *"Redefining Digital Excellence."* (`#D1FB14`, `#01F7D8`, `#0E0E10`, `#398BFE`, `#FFC000`).
  - *Token status:* `src/styles/globals.css` retains neutral shadcn `oklch` `:root` / `.dark` semantic tokens (brand palette mapping remains an explicit future design-token task).
- **Themes:** Supports `light`, `dark`, and `system` modes + `reducedMotion` (`useUIStore` in `rooxel-ui`), applied synchronously before hydration via `#rooxel-prehydration` in `src/app/layout.tsx` and kept live by `src/providers/ThemeProvider.tsx`.
- **Solar Icons V2 (Exclusive Icon System):**
  - Import only from `@solar-icons/react/line-duotone/<icon-name>` with `<Name>Icon` exports (via `src/core/icons/index.ts` or direct path import).
  - Forbidden: barrel imports from `@solar-icons/react`, style suffixes (`*LineDuotone`), competing icon libraries (`lucide-react`, `@radix-ui/react-icons`, Heroicons, Tabler, Phosphor, etc.), and inline `<svg>` outside `src/core/icons/brand.tsx` (third-party OAuth/social marks).
  - Run `npm run icons:check` (and ESLint `solar-icons/convention`) to verify compliance.
- **Images:** Use `next/image` (`<Image>` with `referrerPolicy="no-referrer"`, never `unoptimized` on static/URL UI images) rather than raw `<img>` elements.
- **Connectivity UX & Animations:** Preserve `ApiError` failure distinction (never assert reachability from `navigator.onLine` or add VPN detection), `tw-animate-css`, and `.reduced-motion`.

---

## 9. Environment Variables & Path Aliases

- **Next.js Env (`src/config/env.ts` & `.env.example`):**
  - Client-inlined variables (statically referenced as `process.env.NEXT_PUBLIC_*`): `NEXT_PUBLIC_API_BASE_URL` (default `/api`), `NEXT_PUBLIC_APP_ENV` (`development` | `production`), `NEXT_PUBLIC_APP_NAME` (default `ROOXEL Identity Panel`), `NEXT_PUBLIC_QUERY_DEVTOOLS` (`false`).
  - Server-only variable: `API_PROXY_TARGET` (default `http://localhost:5001`, consumed only in `next.config.ts` `rewrites()`). Never read `process.env.NEXT_PUBLIC_*` outside `src/config/env.ts` and `next.config.ts`.
- **Path Aliases:** `@`, `@app`, `@core`, `@layouts`, `@modules`, `@store`, `@config`, `@lib`, `@i18n`, `@routes`, `@styles`, `@shared` defined in `tsconfig.json` and mirrored in `vitest.config.ts` (verified by `src/__tests__/aliases.test.ts`).

---

## 10. Verification & Git Safety

- **Verification Commands:**
  ```bash
  npm run typecheck    # tsc --noEmit
  npm run lint         # eslint . (@next/eslint-plugin-next + solar-icons/convention)
  npm run icons:check  # node scripts/validate-solar-icons.js
  npm run test         # vitest run (vitest.config.ts)
  npm run check        # typecheck + lint + icons:check + test
  npm run build        # next build (requires NODE_ENV=production if container defaults NODE_ENV=development)
  ```
- **Quality Rules:** Never disable TypeScript strictness, relax ESLint rules, introduce broad `any`, delete failing tests, or report unexecuted checks as passing.
- **Repository Safety:** Never overwrite user work blindly, delete assets without verifying usage, or run destructive commands (`git reset --hard`, `git clean -fd`, `docker compose down -v`).
- **Documentation & ADRs:** Keep `README.md`, `docs/`, `docs/adr/`, and `CHANGELOG.md` synchronized with verified repository facts. Never rewrite historical ADRs or changelog releases.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
