# Module Architecture

All domain features in `src/modules/` follow a feature-oriented modular architecture. Route-level screens always live in `views/`; never create a `pages/` directory inside feature modules.

---

## 1. Directory Contract

```text
src/modules/<feature>/
├── actions/      # Feature-owned application actions & orchestration (cache sync, logout cleanup)
├── api/          # Pure HTTP endpoint wrappers delegating to centralized transport (`@/lib/api`)
├── components/   # Reusable UI & form sections owned by the feature ('use client' where interactive)
├── constants/    # Feature constants, endpoint paths, policies, static options
├── hooks/        # Feature client hooks ('use client'), TanStack Query queries/mutations
├── lib/          # Cohesive internal feature helpers (normalizers, mappers, classifiers)
├── providers/    # Feature-owned React providers & context boundaries ('use client')
├── routes/       # Feature route metadata & navigation definitions (pure data, no JSX elements)
├── store/        # Feature-owned Zustand UI/flow state
├── types/        # Zod schemas & TypeScript contracts
├── utils/        # Pure utilities (e.g., Web Crypto password generator)
├── views/        # Route-level view compositions (`*View.tsx`, 'use client') — SOLE page layer in modules
├── __tests__/    # Feature unit & component tests (vitest.config.ts matches both `__tests__/` and `tests/`)
└── index.ts      # Controlled public module barrel
```

Only create or retain directories needed by the feature; never create empty placeholder directories or empty files.

### Architectural Rules
- **App Router Separation:** `src/app/` contains Next.js routing files (`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`), delegating directly to `src/modules/<feature>/views/*View.tsx` without absorbing domain logic.
- **Views Stay Thin:** Views compose feature hooks, forms, and `components/`, and never call `fetch` or `@/lib/api` directly inside `.tsx` views or components.
- **Client Boundaries:** Files exporting React hooks, `createContext`, `useTranslation`, TanStack Query hooks, or interactive UI declare `'use client';` at the top so barrel exports imported from Server Component `page.tsx` files compile cleanly under Next.js Turbopack.
- **No Spaghetti Coupling:** Avoid circular dependencies and cross-feature imports outside `@/modules/<feature>` barrels or shared `@/lib/*` / `@/core/*` layers.

---

## 2. Inventory of Modules (`src/modules/`)

| Module | View(s) | Key Responsibilities & Integration Status |
|---|---|---|
| `auth` | `SignInView`, `SignUpView`, `VerifyEmailView`, `ForgotPasswordView`, `ResetPasswordView`, `MFASetupView`, `OAuthCallbackView` | Password sign-in, OTP login UI (`/auth/otp/*`, provider-dependent), 3-step sign-up + cryptographic password generator, email verification, password recovery, MFA setup/verify (`next/image` QR display), Google/GitHub OAuth redirect + callback exchange (provider-dependent), logout |
| `profile` | `ProfileView` | `GET/PATCH /auth/me`, avatar upload/delete, email verification resend, personal/contact/social tabs, language & timezone preference synced with i18next |
| `dashboard` | `DashboardView` | Welcome summary, active session count, account status cards, quick navigation links, recent activity feed (`GET /auth/activity` with graceful error/empty states) |
| `account` | `AccountView` | Current email & verification resend, username readout, and explicit backend-pending notices for email change, username change, data export, and account deletion |
| `security` | `SecurityView` | Password change (`POST /auth/password/change`), MFA enable/verify/disable (`next/image` QR display), active sessions tab (shared with `sessions`), and backend-ready views for trusted devices, passkeys, and security audit log |
| `sessions` | `SessionsView` | Active session inspection, single session revocation, revoke-all-other-sessions |
| `settings` | `SettingsView` | Theme & reduced motion (`useUIStore`), language & timezone persistence (`PATCH /auth/me` + `i18n.changeLanguage`), and backend-pending notices for notification/privacy preferences |
| `notifications` | `NotificationsView` | Client-side notification center (`all` / `unread` filtering, mark read, remove, clear) backed by `useNotificationStore` |

---

## 3. Navigation Registration (`src/routes/`)

Each main-panel module exports pure route metadata and a `RouteGroup` (from `src/modules/<feature>/routes/*.routes.tsx`) registered by `registerAllRoutes()` in `src/routes/index.ts` and read by `MainLayout`:
1. `dashboardRouteGroup` (`overview` rail item)
2. `profileRouteGroup`, `accountRouteGroup` (`identity` rail group)
3. `securityRouteGroup`, `sessionsRouteGroup` (`security` rail group)
4. `settingsRouteGroup`, `notificationsRouteGroup` (`preferences` rail group)

URL routing itself is owned by Next.js App Router segments under `src/app/`, while `RouteConfig` / `RouteGroup` metadata drives sidebar labels, Solar Icons, and UI permission visibility (`MainLayout`, `PrimarySidebar`, `SecondarySidebar`, `MobileSidebar`).
