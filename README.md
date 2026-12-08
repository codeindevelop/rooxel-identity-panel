# ROOXEL Identity Panel

Frontend web application for authentication, identity administration, profile management, active session control, security settings, and 15-language localization in the ROOXEL ecosystem.

> **Architecture Status:** Running on **Next.js `16.5.1` (App Router, Turbopack) + React `19.3.1`** with **Persian (`fa`, RTL)** as the default locale and zero-flicker pre-hydration theme/direction initialization.

---

## Scope & Backend Relationship

- **Frontend-only repository:** This codebase owns UI, Next.js App Router routing, client state, form validation, localization, and typed HTTP client integration.
- **External backend contract:** Consumes external **ROOXEL Main API** endpoints over `/api` (proxied in `next.config.ts` via `rewrites()` to `API_PROXY_TARGET`, or pointed directly via `NEXT_PUBLIC_API_BASE_URL`). Backend services, databases, token issuance, and identity infrastructure live outside this repository.
- **Honest integration states:** Features whose Main API endpoints are pending or provider-gated (e.g., email/username mutation, GDPR export, account deletion, notification/privacy server sync, SMS OTP / OAuth providers) display explicit UI notices or empty/error recovery states rather than simulating success.

---

## Tech Stack

- **Framework:** Next.js `16.5.1` (App Router, Turbopack), React `19.3.1`, TypeScript `~6.0.3` (strict)
- **Routing & Layouts:** Next.js App Router (`src/app/`) with `(auth)/(guest)`, `(auth)`, `(panel)`, and `(errors)` route groups + `AuthLayout` / `MainLayout` / `PublicLayout` + client session guards (`ProtectedRoute`, `PublicOnlyRoute`) + contextual sidebar `routeRegistry`
- **State & Forms:** TanStack Query `5.108.6` (server state), Zustand `5.1.0` (client state), React Hook Form `7.93.0` + Zod `4.6.7`
- **UI, Styling & Icons:** Tailwind CSS `4` (`@tailwindcss/postcss`), shadcn/ui (`src/core/ui/`), `tw-animate-css`, Sonner, Solar Icons V2 (`@solar-icons/react/line-duotone/*`)
- **i18n & Fonts:** `i18next` `27.2.11` (15 locales, `fa` default, RTL/LTR), CSS `@font-face` (`Estedad Variable` for RTL & `SF UI Display` for LTR in `src/styles/fonts.css`)
- **Testing & Quality:** Vitest `5.1.2` + jsdom (`vitest.config.ts`) + Testing Library, ESLint `10.15.0` (`@next/eslint-plugin-next` + `solar-icons/convention`), `scripts/validate-solar-icons.js`

---

## Repository & Feature-Module Structure

```text
.
├── AGENTS.md                 # Canonical frontend engineering governance
├── README.md                 # Project overview, setup, and verified scripts
├── CHANGELOG.md              # Release and migration history
├── next.config.ts            # Next.js config, image optimization, and /api rewrites
├── postcss.config.mjs        # Tailwind CSS v4 PostCSS plugin
├── tsconfig.json             # Unified strict TypeScript & path alias configuration
├── vitest.config.ts          # Standalone Vitest + jsdom test configuration
├── .env.example              # Environment variable template
├── docs/                     # Architecture, API, auth, i18n/design, testing, migration & ADRs
├── public/                   # Static public assets
├── scripts/                  # Solar Icons V2 static validator
└── src/
    ├── app/                  # Next.js App Router segments, root layout & error boundaries
    ├── config/               # Zod-validated environment configuration (env.ts)
    ├── core/                 # Shared UI primitives, fonts, icons, hooks, HTTP error pages
    ├── i18n/                 # i18next setup ('fa' default) and 15 locale JSON bundles
    ├── layouts/              # AuthLayout, MainLayout (two-layer sidebar), PublicLayout
    ├── lib/                  # HTTP transport (lib/api), safe redirect helper (lib/navigation), QueryClient (lib/query)
    ├── modules/              # Feature-oriented modules: auth, profile, dashboard, account, security, sessions, settings, notifications
    ├── providers/            # AppProviders, ThemeProvider, LocaleProvider ('use client')
    ├── routes/               # Navigation routeRegistry metadata & client session guards
    ├── store/                # Global Zustand stores (auth, ui, notifications)
    ├── styles/               # Tailwind v4 tokens (globals.css) & @font-face declarations (fonts.css)
    └── test/                 # Vitest + jsdom global test setup
```

Each domain module under `src/modules/<feature>/` organizes code by responsibility (`actions/`, `api/`, `components/`, `constants/`, `hooks/`, `lib/`, `providers/`, `routes/`, `store/`, `types/`, `utils/`, `views/`, and test suites). Route-level screens always live in `views/` (never `pages/`). See [Module Architecture](docs/module-architecture.md).

---

## Localization & Themes

- **15 Supported Locales:** `fa`, `en`, `de`, `fr`, `es`, `ar`, `ru`, `zh`, `ja`, `ko`, `hi`, `tr`, `az`, `ku`, `pt` (RTL for `fa`, `ar`, `ku`).
- **Persian Default & Zero-Flicker Persistence:** First-time visitors default strictly to **Persian (`fa`, `dir="rtl"`)** with no browser-navigator auto-override to English (`detection.order: ['localStorage']` using key `rooxel-locale`). Explicit local locale selection is never overwritten by initial profile responses.
- **Theme Support & Anti-Flicker:** `light`, `dark`, and `system` modes plus `reducedMotion`, persisted in `useUIStore` (`rooxel-ui`) and applied synchronously before hydration by `#rooxel-prehydration` in `src/app/layout.tsx`, then kept reactive by `src/providers/ThemeProvider.tsx`.

---

## Getting Started

### Prerequisites

- **Node.js:** v20+ or v22 (LTS)
- **Package Manager:** `npm`

### Installation & Development

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment:**
   ```bash
   cp .env.example .env
   ```
   Defaults configure `NEXT_PUBLIC_API_BASE_URL=/api` and proxy `/api/*` via Next.js `rewrites()` in `next.config.ts` to server-only `API_PROXY_TARGET=http://localhost:5001`. See [Environment Configuration](docs/environment-configuration.md).
3. **Start the development server (port 3000):**
   ```bash
   npm run dev
   ```
4. **Build and serve production:**
   ```bash
   NODE_ENV=production npm run build
   npm run start
   ```

---

## Scripts

Verified against `package.json`:

| Command | Purpose |
|---|---|
| `npm run dev` | Start Next.js development server on `http://0.0.0.0:3000` with Turbopack and `/api` rewrites |
| `npm run build` | Build production Next.js App Router bundle into `.next/` (`NODE_ENV=production` required if shell sets `NODE_ENV=development`) |
| `npm run start` | Serve built Next.js production server on `http://0.0.0.0:3000` |
| `npm run typecheck` | Run strict TypeScript check (`tsc --noEmit`) |
| `npm run lint` | Run ESLint across the repository (`@next/eslint-plugin-next` + `solar-icons/convention`) |
| `npm run icons:check` | Validate Solar Icons V2 imports, style, exports, and inline `<svg>` rules (`npm run lint:icons` alias also exists) |
| `npm run test` | Run Vitest unit and component tests once (`vitest run`) |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run check` | Run `typecheck`, `lint`, `icons:check`, and `test` sequentially |
| `npm run format` | Format files with Prettier (`prettier --write .` — requires Prettier in environment) |

---

## Documentation

- [Agent Instructions](AGENTS.md)
- [Application Architecture](docs/architecture.md)
- [Module Architecture](docs/module-architecture.md)
- [API Integration](docs/api-integration.md)
- [Authentication Flows](docs/authentication-flows.md)
- [Localization & Design System](docs/localization-and-design-system.md)
- [Environment Configuration](docs/environment-configuration.md)
- [Solar Icons V2 Guide](docs/solar-icons.md)
- [Testing Guide](docs/testing.md)
- [Next.js Migration Strategy & Execution Record](docs/nextjs-migration-strategy.md)
- [Architecture Decision Records (ADRs)](docs/adr/README.md)
- [Changelog](CHANGELOG.md)
