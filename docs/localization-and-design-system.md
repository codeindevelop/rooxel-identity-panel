# Localization, Typography & Design System

This document captures the verified Next.js App Router implementation alongside the approved ROOXEL product governance for localization, RTL support, typography, brand tokens, themes, icons, and animation.

---

## 1. Localization & RTL Strategy

### Supported Locale Set (15 Locales)

`fa`, `en`, `de`, `fr`, `es`, `ar`, `ru`, `zh`, `ja`, `ko`, `hi`, `tr`, `az`, `ku`, `pt` (`src/i18n/locales/*.json`).

All 15 locale files maintain 100% key parity with real translated strings (verified by `src/i18n/__tests__/locales-and-theme.test.tsx`).

### Default Locale & Persistence Rules

| Aspect | Verified Implementation (`src/i18n/index.ts`, `src/app/layout.tsx`, `src/providers/LocaleProvider.tsx`) |
|---|---|
| **Default Locale** | **Persian (`fa`)** everywhere: `DEFAULT_LOCALE = 'fa'`, `lng: 'fa'`, `fallbackLng: 'fa'`, SSR `<html lang="fa" dir="rtl">`, and provider fallbacks `'fa'` |
| **Browser Detection** | `detection.order` is strictly `['localStorage']` (`rooxel-locale`); `'navigator'` detection is removed so browsers set to English never override the Persian default |
| **Zero-Flicker Pre-Hydration** | `#rooxel-prehydration` in `src/app/layout.tsx` sets `document.documentElement.lang` and `dir` synchronously before paint from saved `rooxel-locale` |
| **Server Sync Precedence** | `LocaleProvider.tsx` hydrates saved `rooxel-locale` on mount and guards `user.locale` so initial/stale `GET /auth/me` payloads never overwrite an explicit local user choice; mid-session profile language updates still synchronize cleanly |

### RTL Languages & Layout Verification

- **RTL Locales:** `fa` (Persian), `ar` (Arabic), `ku` (Kurdish), resolved strictly from `getLocaleDirection(locale)` metadata in `src/i18n/index.ts`.
- **Document & CSS Implementation:** `document.documentElement.dir` and `document.documentElement.lang` are synced in `LocaleProvider.tsx` and `FontProvider.tsx`; layouts use CSS logical properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `border-e`, `-end-1`).

---

## 2. Typography

| Role | Approved Direction | Verified Assets (`src/core/assets/fonts/` & `src/styles/fonts.css`) |
|---|---|---|
| **Persian Headings (`h1`–`h6`)** | **Yekan Bakh** | Mapped to `'Estedad Variable'` (`--font-heading` in `[dir="rtl"]`); **Yekan Bakh font files are not yet bundled** (open asset gap) |
| **Persian / RTL Body** | **Estedad** | Bundled as `Estedad[KSHD,wght].woff2` (`Estedad Variable`, weights `100 900`), declared in `src/styles/fonts.css` |
| **Latin / LTR Interfaces** | **SF UI-like typography** | Bundled as `SF UI Display` (`.woff` + `.otf` across weights `100..900`), declared in `src/styles/fonts.css` |

Moving `@font-face` declarations out of JavaScript into `src/styles/fonts.css` allows Next.js SSR HTML/CSS to preload/resolve local fonts immediately without client JS wait.

---

## 3. ROOXEL Brand Identity & Design Tokens

- **Brand:** **ROOXEL**
- **Slogan:** *Redefining Digital Excellence.*
- **Approved Brand Palette:**
  - Lime: `#D1FB14`
  - Turquoise: `#01F7D8`
  - Black: `#0E0E10`
  - Blue: `#398BFE`
  - Yellow: `#FFC000`
- **Verified Token State (`src/styles/globals.css`):**
  - `globals.css` uses Tailwind v4 `@theme`, `@theme inline`, `:root`, and `.dark` CSS custom properties consumed by `src/core/ui/` shadcn primitives (`base-nova` style in `components.json` with `rsc: true`).
  - `:root` and `.dark` define neutral `oklch` shadcn tokens (`--primary: oklch(0.205 0 0)` in light mode, `oklch(0.922 0 0)` in dark mode). Mapping the 5 ROOXEL brand colors into semantic palette tokens remains a separate, intentionally deferred design task.

---

## 4. Themes & Anti-Flicker Governance

- **Supported Modes:** `light`, `dark`, and `system` (`ThemeMode` in `src/store/ui.ts`), persisted in `localStorage` (`rooxel-ui`).
- **Pre-Hydration + Live Sync:** `#rooxel-prehydration` in `src/app/layout.tsx` sets `.dark`, `colorScheme`, and `.reduced-motion` on `document.documentElement` synchronously before first paint (eliminating SSR-to-CSR flash), while `src/providers/ThemeProvider.tsx` (`'use client'`) keeps `.dark` and `.reduced-motion` synchronized with `useUIStore`, system color-scheme changes, and `prefers-reduced-motion: reduce`. (`next-themes` remains used solely by `src/core/ui/sonner.tsx` or bypassed by `ToasterWithDirection`.)

---

## 5. Animation & Reduced Motion

- Animations use `tw-animate-css` (`^1.4.0`), Tailwind CSS transitions, and `.reduced-motion` (`src/styles/globals.css`). No competing animation library was introduced; transitions preserve logical CSS directionality and `prefers-reduced-motion` compliance.
