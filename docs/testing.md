# Testing Guide

ROOXEL Identity Panel uses **Vitest 5**, **jsdom**, and **@testing-library/react** (`vitest.config.ts`, `src/test/setup.ts`).

---

## 1. Running Tests & Quality Checks

```bash
npm run test                      # Single-run Vitest suite (src/**/__tests__ and src/**/tests)
npm run test:watch                # Watch mode during active development
npm run typecheck                 # Strict TypeScript check (`tsc --noEmit`)
npm run lint                      # ESLint across repository (@next/eslint-plugin-next + Solar Icons V2)
npm run icons:check               # Package-backed Solar Icons V2 & inline SVG validator
npm run check                     # Runs typecheck + lint + icons:check + test
NODE_ENV=production npm run build # Full Next.js production build (Turbopack)
```

---

## 2. Global Test Environment (`src/test/setup.ts`)

- Mounts `@testing-library/jest-dom/vitest` matchers and runs `cleanup()` after each test.
- Polyfills jsdom globals required by `ThemeProvider`, `FontProvider`, and Radix/Base UI primitives:
  - `window.matchMedia`
  - `ResizeObserver`
  - `Element.prototype.scrollIntoView`
  - `Element.prototype.hasPointerCapture`, `setPointerCapture`, `releasePointerCapture`

---

## 3. Verified Test Suites (7 Files, 29 Tests)

| File | Coverage |
|---|---|
| `src/__tests__/aliases.test.ts` | Verifies path aliases in `vitest.config.ts` and `tsconfig.json` stay aligned (`noUnused` + alias checks) |
| `src/lib/api/__tests__/api-client.test.ts` | Tests `api` client Bearer attachment, single-flight 401 refresh + replay, refresh failure logout trigger, and NestJS `ApiError` normalization |
| `src/modules/auth/__tests__/password-generator.test.ts` | Tests `generateSecurePassword`, `evaluatePasswordStrength`, `detectIdentifierKind`, and `buildSignUpPayload` |
| `src/modules/auth/__tests__/auth-flows.test.tsx` | Tests password login + visibility toggle (`next/navigation` + `next/link` mocks), 3-step registration with cryptographic password generation, OTP login, password recovery, OAuth callback, and logout session clearing |
| `src/modules/profile/__tests__/ProfileView.test.tsx` | Tests loading skeleton, API error alert + retry, `displayName` validation, profile save (`PATCH /auth/me`) + query cache invalidation, and dynamic language switching |
| `src/routes/__tests__/routing-and-sidebar.test.tsx` | Tests session-resolution spinner guard, `ProtectedRoute` / `PublicOnlyRoute` Next.js redirects (`?callbackUrl=` + open-redirect sanitization), HTTP error pages (`400`–`503`), and two-layer primary/secondary sidebar navigation |
| `src/i18n/__tests__/locales-and-theme.test.tsx` | Verifies Persian (`fa`) is the default locale without browser `'navigator'` override, explicit user locale precedence over stale `user.locale`, 15-locale key parity, dynamic `lang`/`dir`/font updates across RTL & LTR, and dark theme + `.reduced-motion` toggles |

---

## 4. Testing Boundaries & Remaining Coverage Gaps

- **Test Boundaries:** Network boundaries use `setFetchImplementation` or `vi.spyOn(...)` and Next.js router/link hooks are mocked in unit/component tests so Vitest stays fast and deterministic. SSR HTML rendering and static prerendering are verified separately via `next build` and `next start` HTTP checks.
- **Directory Naming Support:** `vitest.config.ts` includes both `src/**/__tests__/**/*.test.{ts,tsx}` (used by the 7 current test suites) and `src/**/tests/**/*.test.{ts,tsx}`.
- **Remaining Coverage Gaps:** `dashboard`, `account`, `security`, `sessions`, `settings`, and `notifications` do not yet have dedicated module-level unit/component test suites, and automated Playwright browser E2E tests (e.g., live hydrated RTL visual regression checks across mobile sheets/dialogs) are not yet installed.
