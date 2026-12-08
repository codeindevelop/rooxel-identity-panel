# ADR-0003: State Management (TanStack Query + Zustand) and Forms (RHF + Zod)

- **Status:** Accepted
- **Scope:** Client state, server cache, and form validation

## Context

Identity Panel handles both server-authoritative resources (identity record, sessions, MFA status, security events) and purely local client state (theme, reduced motion, sidebar collapse, multi-step wizard drafts, local notifications), alongside complex validated forms (3-step registration, password policy, profile editing).

## Decision

1. **TanStack Query v5 (`src/lib/query/`):** Owns all API fetching, caching, invalidation, refetching, and mutation lifecycles through a single `QueryClient` (`createQueryClient()`) and centralized `queryKeys`.
2. **Zustand v5 (`src/store/` & `<feature>/store/`):** Owns strictly client-side UI preferences (`useUIStore`), local notifications (`useNotificationStore`), session bridge state (`useAuthStore`), and ephemeral feature flow state (`auth-flow.store.ts`, `profile.store.ts`). API data must not be duplicated into Zustand.
3. **React Hook Form + Zod 4:** Standard library pair for form state and schema validation (`@hookform/resolvers`).

## Consequences

- **Positive:** Clear separation between server truth and client UI state; predictable cache invalidation across mutations.
- **Trade-offs:** Requires wrapping App Router client roots cleanly with `QueryClientProvider` during the Next.js migration.
