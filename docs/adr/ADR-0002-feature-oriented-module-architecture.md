# ADR-0002: Feature-Oriented Module Architecture and `src/app/` Boundary

- **Status:** Accepted
- **Scope:** `src/modules/` and `src/app/`

## Context

Identity Panel manages multiple independent identity domains (`auth`, `profile`, `dashboard`, `account`, `security`, `sessions`, `settings`, `notifications`). Scattering feature logic across global folders or embedding business workflows directly inside route files creates tight coupling and slows framework migration.

## Decision

1. **Feature Ownership (`src/modules/<feature>/`):** Every business domain owns its `actions/`, `api/`, `components/`, `constants/`, `hooks/`, `lib/`, `providers/`, `routes/`, `store/`, `types/`, `utils/`, `views/`, and tests (currently `__tests__/`, aligning to `tests/`). Directories are created only when needed.
2. **`views/` Over `pages/`:** Route-level compositions live exclusively in `views/` (`*View.tsx`). Feature modules must never contain a `pages/` directory.
3. **App Router Boundary (`src/app/`):** In the target Next.js architecture, `src/app/` contains only framework routing, layouts, loading/error boundaries, and metadata, delegating page rendering to `src/modules/<feature>/views/`.
4. **Shared Infrastructure Boundary (`src/core/`, `src/lib/`, `src/store/`):** Only genuinely cross-cutting primitives (UI kit, icons, fonts, HTTP transport, query client, global UI/auth/notification stores) live outside feature modules.

## Consequences

- **Positive:** Isolates framework routing from domain code, making the future Vite-to-Next.js migration localized to `src/app/` and navigation wrappers while keeping feature modules intact.
- **Trade-offs:** Requires discipline to avoid cross-feature circular imports and keep views thin.
