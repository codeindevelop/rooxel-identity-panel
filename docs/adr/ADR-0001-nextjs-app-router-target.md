# ADR-0001: Next.js App Router as Approved Target Frontend Framework

- **Status:** Proposed (Approved Target Direction; Implementation Deferred)
- **Scope:** ROOXEL Identity Panel Frontend (`identity-panel`)

## Context

ROOXEL Identity Panel currently runs as a Vite 8 + React 19 + React Router 8 single-page application (`src/main.tsx`, `src/routes/AppRouter.tsx`). To align with ROOXEL's permanent frontend engineering architecture—supporting Server Components by default, server-rendered initial HTML without theme/RTL flicker, clearer server/client secret boundaries, and framework-native routing—Next.js App Router has been selected as the target framework.

## Decision

1. **Target Framework:** Adopt **Next.js App Router** (latest stable version verified against React compatibility at implementation time) as the target runtime for Identity Panel.
2. **Phased Execution:** Separate governance/documentation alignment (current task) from the framework migration (subsequent authorized task). Do not maintain two competing runtimes simultaneously once migration executes.
3. **Preservation:** Preserve all verified features, `src/modules/<feature>/` domain logic, TanStack Query + Zustand split, Solar Icons V2, 15 locales, and ROOXEL design identity during migration.

## Consequences

- **Positive:** Eliminates client-only boot flicker (theme, RTL direction, session shell), enables React Server Components by default, and enforces strict server-only vs. `NEXT_PUBLIC_*` environment separation.
- **Trade-offs:** Requires replacing React Router (`src/routes/*`) with `src/app/` route segments, auditing `localStorage` session persistence (`src/store/auth.ts`), and migrating Vite dev-server proxying (`vite.config.ts`) before Vite can be removed.
