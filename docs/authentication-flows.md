# Authentication Flows & Frontend Security

All authentication screens live in `src/modules/auth/views/` inside `AuthLayout` (`src/app/(auth)/(guest)/` and `src/app/(auth)/`), using Zod validation, Solar Icons V2, and `useAuthStore` + `AuthSessionSync` session hydration. Routes reading query parameters (`useSearchParams`) are wrapped in React `<Suspense>` inside their `page.tsx` entry points.

Authentication authority, credential verification, token issuance, and authorization enforcement belong exclusively to the external ROOXEL Main API backend.

---

## 1. Unified Sign In (`SignInView.tsx`)

Supports two modes sharing one localized card:
1. **Password Mode:** Accepts email, phone/mobile, or username (`detectIdentifierKind` classifies `email` / `mobile` / `username`), password visibility toggle, "Remember me" option, and link to `/forgot-password`. Submits `POST /auth/signin`, stores tokens/user in `useAuthStore`, and navigates to `sanitizeCallbackUrl(searchParams.get('callbackUrl'), '/dashboard')`.
2. **One-Time Code (OTP Login) Mode:** Requests a 6-digit login code (`POST /auth/otp/request`), renders a 6-slot `InputOTP` verification step with countdown resend timer, and submits `POST /auth/otp/verify` to establish an authenticated session. Requires Main API OTP delivery support.

---

## 2. Three-Step Registration (`SignUpView.tsx`)

1. **Step 1 — Identity & Contact Details:** First name, last name, unified identifier (`email`, `mobile`, or `username`), conditional contact email when signing up with username/phone, optional custom username, and terms acceptance.
2. **Step 2 — Password Setup & Cryptographic Generator:** Includes password + confirmation inputs, real-time 5-rule policy strength meter (minimum 8 chars, lowercase, uppercase, digit, symbol), and **Generate Random Password** (`generateSecurePassword()` using `crypto.getRandomValues` producing 16-character passwords that satisfy every policy rule) with one-click copy. Submits `POST /auth/signup`.
3. **Step 3 — OTP Verification (`VerifyEmailView.tsx` / inline step):** 6-digit verification entry with expiration tracking, resend cooldown countdown, invalid-code inline error feedback, and rate-limit (`retryAfterSeconds`) handling via `POST /auth/email/verify` and `POST /auth/email/verify/resend`.

---

## 3. Password Recovery (`ForgotPasswordView.tsx` & `ResetPasswordView.tsx`)

1. User enters email, mobile, or username on `/forgot-password` -> `POST /auth/password/reset/request`.
2. `/reset-password` handles token/OTP validation, new password + confirmation with strength check, and submits `POST /auth/password/reset/confirm` with generic security responses to prevent account enumeration.

---

## 4. Google & GitHub OAuth (`OAuthButtons.tsx` & `OAuthCallbackView.tsx`)

- `authApi.createOAuthAuthorizeUrl(provider, callbackUrl)` generates a cryptographically random `state`, records `{ state, provider, callbackUrl }` (with `callbackUrl` sanitized via `sanitizeCallbackUrl`) in `sessionStorage`, and redirects via `window.location.assign` to `buildUrl(apiBaseUrl, '/auth/oauth/<provider>', ...)`. No OAuth client secrets live in frontend code.
- `OAuthCallbackView` (`/auth/oauth/callback`) validates returned `code` / `state` / `error` query parameters, exchanges the authorization code via `POST /auth/oauth/callback` (`withAuth: false`), stores the returned session, and navigates safely to `sanitizeCallbackUrl(...)` without asking for a password or OTP. Operational status depends on backend Google/GitHub OAuth provider configuration.

---

## 5. MFA & Session Lifecycle

- **MFA Setup (`MFASetupView.tsx` & `MfaManagementCard.tsx`):** Supports TOTP QR/secret setup (`POST /auth/mfa/setup`, rendered with `next/image` `<Image>`), verification (`POST /auth/mfa/enable` / `/auth/mfa/verify`), backup code display, and MFA disable confirmation modal (`POST /auth/mfa/disable`).
- **Session Initialization (`AuthSessionSync.tsx`):** On mount, if access and refresh tokens exist, `useAuthSession()` resolves `GET /auth/me` before clearing `isResolvingSession`, preventing authenticated chrome from flashing.
- **Silent Refresh (`interceptors.ts`):** Concurrent `401` responses share a single `POST /auth/refresh` request and replay once; refresh failure clears the session via `onSessionExpired()`.
- **Logout (`useLogout`):** Calls `POST /auth/signout`, clears `useAuthStore` + `queryClient.clear()`, clears local auth flow drafts, and navigates to `/signin` via `next/navigation`.

---

## 6. Security Controls & Honest Constraints

1. **Open-Redirect Protection (`src/lib/navigation/redirect.ts`):** `ProtectedRoute`, `PublicOnlyRoute`, `SignInView`, `SignUpView`, `MFASetupView`, and `OAuthCallbackView` all share `?callbackUrl=` validated through `sanitizeCallbackUrl()`, rejecting protocol-relative (`//`), backslash (`/\`), and off-origin URLs (`https://`).
2. **Client-Side Guards Are UX Only:** `ProtectedRoute`, `PublicOnlyRoute`, and permission-aware UI (`roles` / `permissions` on `CurrentUser`) never enforce authorization. All sensitive mutations and data reads remain enforced by the external Main API.
3. **Token Persistence (`localStorage`):** Because the verified Main API contract currently returns Bearer token pairs in JSON responses, `src/store/auth.ts` continues persisting `accessToken`, `refreshToken`, and `user` in `localStorage` (`rooxel-auth`). Migrating to `HttpOnly` cookie sessions requires coordinated backend cookie support or a BFF session layer and has not been fabricated client-side.
