# ADR-0004: Persian (`fa`) Default Locale, 15-Locale Parity, and RTL Governance

- **Status:** Accepted (Code Alignment Pending)
- **Scope:** `src/i18n/`, `src/core/fonts/`, `src/app/providers/`

## Context

Identity Panel serves 15 locales (`fa`, `en`, `de`, `fr`, `es`, `ar`, `ru`, `zh`, `ja`, `ko`, `hi`, `tr`, `az`, `ku`, `pt`) with RTL support for `fa`, `ar`, and `ku`. Currently, `src/i18n/index.ts` initializes `lng: 'en'`, `fallbackLng: 'en'`, and `'navigator'` browser language detection, and `LocaleProvider.tsx` overwrites active language whenever `user.locale` differs.

## Decision

1. **Persian Default:** **Persian (`fa`)** is the canonical default locale for first-time visitors without a saved locale preference. Browser `navigator` language must not silently switch the app to English.
2. **Explicit User Precedence:** Saved user locale choices survive refreshes/restarts, and stale server responses (`GET /auth/me`) must not override a newer explicit client selection.
3. **RTL & Typography:** `fa`, `ar`, and `ku` require document-level `dir="rtl"` and logical CSS properties across all components/overlays. Approved typography pairs **Yekan Bakh** (Persian headings, pending asset bundling) with **Estedad** (Persian body, bundled as `Estedad Variable`) and **SF UI Display** (Latin interfaces, bundled).

## Consequences

- **Positive:** Guarantees consistent Persian-first onboarding and full RTL layout fidelity.
- **Migration Action:** Current code (`src/i18n/index.ts`, `AppProviders.tsx`, `LocaleProvider.tsx`, `FontProvider.tsx`, and `locales-and-theme.test.tsx`) must be updated during migration/alignment to switch default from `en` to `fa` and guard server-locale hydration.
