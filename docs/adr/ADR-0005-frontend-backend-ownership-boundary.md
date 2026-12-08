# ADR-0005: Frontend-Only Repository Ownership and External API Boundary

- **Status:** Accepted
- **Scope:** Entire ROOXEL Identity Panel repository

## Context

Identity Panel integrates with ROOXEL Main API for authentication, identity profiles, MFA, and session management. Previous documentation referenced monorepo relative paths (`05-frontend/identity-panel/`, `01-platform/main-api/`) and could imply shared ownership over backend contracts.

## Decision

1. **Standalone Frontend Boundary:** This repository owns only the Identity Panel frontend. All paths resolve from repository root; no backend services, database schemas, migrations, or token-issuing servers belong here.
2. **External Backend Contracts:** All API calls go through `src/lib/api/` (`apiBaseUrl` from environment configuration) targeting verified external Main API endpoints.
3. **No Fabricated Functionality:** Endpoints that are unprovisioned or provider-gated (e.g., email/username mutation, GDPR export, account deletion, OTP/OAuth when unconfigured) must surface honest notices or empty/error states rather than mocked success.
4. **Security Authority:** Client guards (`ProtectedRoute`, role/permission UI checks) are UX conveniences only; authorization is enforced solely by the backend. `localStorage` token persistence (`src/store/auth.ts`) is an existing contract constraint to be evaluated for `HttpOnly` cookie migration when backend support is verified.

## Consequences

- **Positive:** Prevents accidental mock backends, secret leakage in `VITE_*` / `NEXT_PUBLIC_*`, or drift between documented and actual backend capabilities.
- **Trade-offs:** Frontend features awaiting backend endpoints remain explicitly gated until backend contracts are delivered.
