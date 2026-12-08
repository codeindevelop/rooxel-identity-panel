# Changelog

All notable changes to the Identity Panel project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- **Next.js 16 App Router Migration & Persian (`fa`) Default Alignment**:
  - Migrated runtime from Vite 8 + React Router 8 to **Next.js `16.5.1` App Router** (`next.config.ts`, `postcss.config.mjs`, unified `tsconfig.json`, `vitest.config.ts`, `@next/eslint-plugin-next`) and removed Vite entry points (`vite.config.*`, `index.html`, `src/main.tsx`, `src/vite-env.d.ts`, `tsconfig.app.json`, `tsconfig.node.json`) and legacy dependencies (`vite`, `react-router`, `@tailwindcss/vite`, `eslint-plugin-react-refresh`)
  - Implemented Next.js App Router hierarchy under `src/app/` (`layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`, `page.tsx`, `(auth)/(guest)`, `(auth)`, `(panel)`, and `(errors)` route groups) delegating directly to `src/modules/<feature>/views/*`
  - Moved root client providers into `src/providers/` (`AppProviders.tsx`, `ThemeProvider.tsx`, `LocaleProvider.tsx`), marked interactive client hooks/contexts/components with `'use client'`, and migrated MFA QR code images to `next/image`
  - Migrated all navigation (`src/routes/guards.tsx`, layouts, auth views, dashboard links) from `react-router` to `next/link` and `next/navigation`, standardized `?callbackUrl=` redirect flow with `sanitizeCallbackUrl()` (`src/lib/navigation/redirect.ts`) against open redirects
  - Set **Persian (`fa`, RTL)** as the strict default locale across `src/i18n/index.ts`, `src/app/layout.tsx`, `src/core/fonts/FontProvider.tsx`, and `LocaleProvider.tsx`; removed `'navigator'` auto-override and guarded `user.locale` hydration against overwriting explicit `rooxel-locale` user preferences
  - Eliminated initial theme/RTL/font FOUT using CSS `@font-face` (`src/styles/fonts.css`) and synchronous `#rooxel-prehydration` script in `src/app/layout.tsx`
  - Migrated environment variables from `VITE_*` to static `NEXT_PUBLIC_*` in `src/config/env.ts` and `.env.example`, keeping `API_PROXY_TARGET` server-only in `next.config.ts` `rewrites()`
  - Updated test suites (`aliases.test.ts`, `locales-and-theme.test.tsx`, `auth-flows.test.tsx`, `ProfileView.test.tsx`, `routing-and-sidebar.test.tsx`) for Next.js configuration and Persian default assertions
  - Updated `AGENTS.md`, `README.md`, `docs/*.md`, and added `ADR-0006` documenting the executed Next.js migration

- **Frontend Engineering Governance & Documentation Alignment**:
  - Updated `AGENTS.md` and `README.md` to establish standalone frontend-only ownership and remove monorepo path assumptions (`05-frontend/identity-panel/`, `01-platform/main-api/`)
  - Updated `docs/architecture.md`, `docs/module-architecture.md`, `docs/api-integration.md`, `docs/authentication-flows.md`, `docs/environment-configuration.md`, `docs/solar-icons.md`, and `docs/testing.md`

### Added

- **docs/localization-and-design-system.md**: Documented 15-locale governance, Persian (`fa`) default locale alignment, RTL rules, typography (`Estedad Variable` / `SF UI Display` bundled vs. pending Yekan Bakh asset), ROOXEL brand colors, themes, and reduced-motion animations
- **docs/nextjs-migration-strategy.md**: Documented Vite-to-Next.js App Router migration strategy, execution outcomes, and remaining post-migration backlog
- **docs/adr/**: Added Architecture Decision Records (`ADR-0001` through `ADR-0006`) and `docs/adr/README.md`

## [2.1.0] - 2026-12-07

### Changed

- **Solar Icons V2 Migration**: Migrated all Solar Icons imports from barrel imports to path-based imports
  - Updated `src/core/icons/index.ts` with correct path-based imports using Line Duotone style
  - Fixed all route files (`dashboard.routes.tsx`, `profile.routes.tsx`, `account.routes.tsx`, `security.routes.tsx`, `settings.routes.tsx`)
  - Fixed error pages (`Error404.tsx`, `Error500.tsx`)
  - Fixed UI components (`dialog.tsx`, `checkbox.tsx`)
  - Fixed navigation layout (`MainLayout.tsx`)

### Fixed

- Added missing `Link` import in `MainLayout.tsx`
- Removed unused `HomeLineDuotone` import from `src/routes/index.tsx`

### Added

- **docs/solar-icons.md**: Comprehensive Solar Icons V2 integration guide with:
  - Import conventions and examples
  - Icon naming differences from Lucide React
  - Central icon mapping reference
  - Troubleshooting tips

- **scripts/validate-solar-icons.js**: Automated validation script to detect barrel imports
  - Can be run via `npm run lint:icons`
  - Validates all `.ts` and `.tsx` files in the source directory

- **eslint-solar-icons.js**: Custom ESLint rule to prevent barrel imports
  - Integrated into `eslint.config.js`
  - Reports errors when barrel imports are detected

### Security

- No security-related changes in this release

## [2.0.0] - Previous Release

Initial production-ready release with:
- Authentication flows (sign in/up, OTP, password recovery, MFA)
- Profile management
- Account settings
- Security settings
- App settings
- 15 locales with RTL support