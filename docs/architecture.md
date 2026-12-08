# Application Architecture

ROOXEL Identity Panel is a modular React + TypeScript frontend application running on **Next.js `16.5.1` App Router (Turbopack)**, organized around React Server Component route shells, feature-oriented domain modules (`src/modules/`), centralized HTTP transport, and explicit server/client state separation.

---

## 1. App Router Entry, Pre-Hydration & Provider Composition

1. **`src/app/layout.tsx` (Root Server Component):**
   - Exports typed Next.js `Metadata` (`ROOXEL Identity Panel`).
   - Imports `src/core/assets/css/index.css` (which loads `src/styles/fonts.css` `@font-face` definitions and `src/styles/globals.css` Tailwind v4 design tokens).
   - Renders `<html lang="fa" dir="rtl" suppressHydrationWarning>` so SSR defaults cleanly to Persian RTL without layout shift.
   - Injects a synchronous `<script id="rooxel-prehydration">` in `<head>` that reads `localStorage` (`rooxel-ui` for `theme` / `reducedMotion` and `rooxel-locale` for saved language) before first paint, preventing light/dark, reduced-motion, and RTL/LTR flicker.
   - Wraps `{children}` in `<AppProviders><AuthSessionSync>{children}</AuthSessionSync></AppProviders>`.
2. **`src/providers/AppProviders.tsx` (`'use client'`):**
   - Initializes a single per-client `QueryClient` via `useState(() => createQueryClient())`.
   - Composes in order:
     - `QueryClientProvider`
     - `I18nextProvider` (`src/i18n/index.ts`, defaulting to `'fa'` without `'navigator'` override)
     - `SolarProvider` (Line Duotone stroke/size context for Solar Icons V2)
     - `FontProvider` (updates `--font-sans`, `--font-heading`, `--font-mono`, and `lang`/`dir` reactively on locale change)
     - `ThemeProvider` (`src/providers/ThemeProvider.tsx`, reading `useUIStore` and `prefers-reduced-motion` / `prefers-color-scheme`)
     - `LocaleProvider` (`src/providers/LocaleProvider.tsx`, hydrating saved `rooxel-locale`, guarding `user.locale` against overwriting explicit local preferences, and dispatching `rooxel:locale-change`)
     - `TooltipProvider` (`@radix-ui/react-tooltip` timing)
     - `<ToasterWithDirection />` (`sonner` positioned by RTL/LTR direction)
     - `AuthSessionSync` (`src/modules/auth/providers/AuthSessionSync.tsx`, calling `useAuthSession()` to hydrate `GET /auth/me` when tokens exist)

---

## 2. State Management & Forms Split

| Concern | Owner | Files |
|---|---|---|
| **Server State** (profile, sessions, activity, devices, passkeys, security events) | TanStack Query v5 | `src/lib/query/query-client.ts`, `src/lib/query/query-keys.ts`, feature `hooks/` |
| **Global Auth Session** (tokens, current user snapshot, `isAuthenticated`) | Zustand (`useAuthStore`) | `src/store/auth.ts`, `src/lib/api/auth-bridge.ts` |
| **Global UI Preferences** (theme, reduced motion, sidebar drawer/collapse state) | Zustand (`useUIStore`) | `src/store/ui.ts` |
| **In-App Notifications** (local alert center & unread badge) | Zustand (`useNotificationStore`) | `src/store/notifications.ts` |
| **Local Feature Flow State** (sign-in mode/registration draft, active profile tab) | Feature Zustand stores | `src/modules/auth/store/auth-flow.store.ts`, `src/modules/profile/store/profile.store.ts` |
| **Forms & Validation** | React Hook Form + Zod 4 | Feature `components/` & `types/` |

Query defaults (`src/lib/query/query-client.ts`):
- `staleTime`: 60 seconds
- `gcTime`: 5 minutes
- `refetchOnWindowFocus`: `false`
- `refetchOnReconnect`: `true`
- Retries: disabled for aborted requests, `429` rate limits, and deterministic `4xx` responses; up to 2 retries for transient `5xx`/network failures.

---

## 3. Next.js App Router & Layout Architecture

### Route Tree (`src/app/`)

| Segment / Group | Purpose | Layout / Guard |
|---|---|---|
| `src/app/page.tsx` | Root redirect (`redirect('/dashboard')`) | Server redirect |
| `src/app/(auth)/(guest)/` | `/signin`, `/signup`, `/forgot-password`, `/reset-password` | `AuthLayout` + `PublicOnlyRoute` |
| `src/app/(auth)/` | `/verify-email`, `/auth/oauth/callback`, `/mfa-setup` | `AuthLayout` |
| `src/app/(panel)/` | `/dashboard`, `/profile`, `/account`, `/security`, `/sessions`, `/settings`, `/notifications`, `/activity`, `/devices`, `/api-keys`, `/team` | `ProtectedRoute` + `MainLayout` |
| `src/app/(errors)/` | `/400`, `/401`, `/403`, `/404`, `/408`, `/429`, `/500`, `/502`, `/503` | `ErrorPage` |
| `src/app/loading.tsx`, `error.tsx`, `not-found.tsx` | Global loading fallback (`SessionLoadingScreen`), error boundary (`500`), and `404` handler | App Router boundaries |

Routes calling `useSearchParams()` are wrapped in React `<Suspense fallback={<SessionLoadingScreen />}>` inside their `page.tsx` files so Next.js static prerendering completes cleanly.

### Navigation Registry & Guards (`src/routes/`)
- Feature modules export `RouteConfig[]` and `RouteGroup` metadata (no JSX elements) from `src/modules/<feature>/routes/*.routes.tsx`.
- `src/routes/index.ts` registers all module groups into `routeRegistry` (`src/routes/registry.ts`), driving **`MainLayout`** (`PrimarySidebar` icon rail + contextual `SecondarySidebar` + `MainHeader` + `MobileSidebar`).
- Route guards (`src/routes/guards.tsx`):
  - `ProtectedRoute`: displays `SessionLoadingScreen` while `isResolvingSession` is true and redirects unauthenticated users via `next/navigation` to `/signin?callbackUrl=<encoded>`.
  - `PublicOnlyRoute`: keeps unauthenticated visitors on guest auth flows and redirects authenticated users to `sanitizeCallbackUrl(searchParams.get('callbackUrl'), '/dashboard')` (`src/lib/navigation/redirect.ts`).

---

## 4. Connectivity, Error Handling & Animation

- **Connectivity & Error States:** `src/lib/api/` distinguishes HTTP responses (`ApiError.kind === 'http'`), network failures (`'network'`), timeouts (`'timeout'`, 15s default in `request.ts`), aborted requests (`'aborted'`), and parse errors (`'parse'`), alongside dedicated HTTP error pages (`ErrorPage.tsx`). The frontend does **not** rely on `navigator.onLine` to assert API reachability and implements **no** VPN detection or blocking heuristics.
- **Animations & Reduced Motion:** Animations rely on `tw-animate-css` (`src/styles/globals.css`), Tailwind CSS transition classes, and the `.reduced-motion` root CSS override controlled before hydration by `#rooxel-prehydration` and reactively by `ThemeProvider`. See [Localization & Design System](localization-and-design-system.md).
