# ROOXEL Identity Panel — Agent Instructions

> **This is the canonical AGENTS.md for the identity-panel frontend module.**
> Read alongside the root `AGENTS.md` and any applicable domain-level instructions.

## 1. Module Overview

**Path:** `05-frontend/identity-panel/`

**Responsibility:** Identity and account management frontend application. Handles
authentication, profile management, account settings, security settings, and
localization for the ROOXEL ecosystem.

**Architecture:** Modular Monolith following ROOXEL standards. All code under
`src/modules/` with feature-based organization.

**Backend Dependency:** ROOXEL Main API (`01-platform/main-api/`) provides all
authentication and identity endpoints. Frontend consumes JSON:API over HTTPS.

**Current Status:** Production-ready. All core flows implemented:
authentication, profile, account, security, and settings modules.

## 2. Directory Structure

```
src/
├── app/              # Root routing and providers
├── core/             # Shared UI components, hooks, libs
├── layouts/          # Page layouts (MainLayout, AuthLayout, PublicLayout)
├── modules/          # Feature modules (canonical structure below)
│   ├── auth/         # Authentication flows
│   ├── dashboard/    # Dashboard with stats, activity feed
│   ├── profile/      # User profile CRUD
│   ├── account/      # Account management (email, username, delete)
│   ├── security/     # Password, MFA, sessions, devices
│   └── settings/     # Appearance, notifications, privacy, localization
├── i18n/             # i18next configuration (15 locales + RTL)
├── store/            # Zustand stores (auth, UI, notifications, navigation)
├/lib/               # API client, query client, utils
├── routes/           # Route type definitions
├── styles/           # Global Tailwind CSS, theme tokens
└── types/            # Shared TypeScript types
```

## 3. Canonical Module Structure (MANDATORY)

**Every module under `src/modules/` MUST follow this exact structure:**

```
src/modules/<feature-name>/
├── controllers/           # HTTP presentation layer (one per endpoint group)
│   ├── <action-name>/
│   │   └── <action-name>.controller.ts
│   └── .gitkeep
├── services/              # Application use cases (one per use case)
│   ├── <action-name>/
│   │   └── <action-name>.service.ts
│   └── .gitkeep
├── repositories/          # Database abstraction
│   ├── contracts/
│   │   └── <entity>.repository.ts
│   ├── prisma/
│   │   └── prisma-<entity>.repository.ts
│   └── .gitkeep
├── queries/               # Read operations (CQRS)
│   ├── <query-name>/
│   │   └── <query-name>.query.ts
│   └── .gitkeep
├── requests/              # Input validation contracts
│   ├── <action-name>/
│   │   └── <action-name>.request.ts
│   └── .gitkeep
├── resources/             # Output response contracts
│   ├── <resource-name>/
│   │   ├── <resource-name>.resource.ts
│   │   └── <resource-name>.resource.mapper.ts
│   └── .gitkeep
├── exceptions/            # Domain-specific exceptions
│   ├── <exception-name>.exception.ts
│   └── .gitkeep
├── routes/                # Route metadata
│   ├── <route-name>.route.ts
│   └── .gitkeep
├── events/                # Domain/integration events
│   ├── <event-name>.event.ts
│   └── .gitkeep
├── listeners/             # Event listeners
│   ├── <listener-name>/
│   │   └── <listener-name>.listener.ts
│   └── .gitkeep
├── jobs/                  # Background jobs
│   ├── <job-name>/
│   │   └── <job-name>.job.ts
│   └── .gitkeep
├── tests/                 # Unit and integration tests
│   ├── <action-name>/
│   │   ├── <action-name>.service.spec.ts
│   │   └── fixtures/
│   └── .gitkeep
├── interfaces/            # Shared interfaces
│   └── .gitkeep
├── types/                 # Shared types
│   └── .gitkeep
├── constants/             # Module constants
│   └── .gitkeep
├── mappers/               # Data mappers
│   └── .gitkeep
├── <feature-name>.module.ts
└── README.md
```

**Mandatory Rules:**
- Every module MUST have all directories listed above.
- One controller per endpoint or cohesive endpoint group.
- One service per use case (not per entity).
- Repository contracts separate from Prisma implementation.
- Read queries separated from write operations.
- Request/Response contracts separate from database models.
- Domain exceptions in dedicated directory.
- Events, listeners, and jobs for async processing.
- Tests organized by use case.

**Prohibited:**
- Creating empty directories without `.gitkeep`.
- Placing all CRUD operations in a single service file.
- Placing all endpoints in a single controller file.
- Direct Prisma access in application services or controllers.
- Mixing read queries with write operations in services.
- Using Prisma model types directly in API responses.

## 4. Implemented Modules

| Module | Status | Description |
|---|---|---|
| `auth` | ✅ Complete | Sign in/up, OTP, password recovery, MFA, passkeys, OAuth |
| `dashboard` | ✅ Complete | Primary/secondary sidebar, stats, activity feed, quick actions |
| `profile` | ✅ Complete | Personal info, contact info, social links with real API integration |
| `account` | ✅ Complete | Email change, username change, data export, delete account |
| `security` | ✅ Complete | Password change, MFA setup/verify/disable, sessions, devices, passkeys |
| `settings` | ✅ Complete | Appearance, notifications, privacy, localization (15 languages) |

## 5. Key Conventions

### 5.1 Path Aliases
```
@/core/ui     → src/core/ui
@/core/hooks  → src/core/hooks
@/core/utils  → src/core/utils
@/store       → src/store
@/lib         → src/lib
@/i18n        → src/i18n
@/routes      → src/routes
@/styles      → src/styles
@/types       → src/types
@/shared      → src/shared
```

### 5.2 Component Import Pattern
```
import { Button } from '@/core/ui/button';
import { useAuthStore } from '@/store';
import { authService } from '@/modules/auth/services/auth.service';
```

### 5.3 Styling
- Tailwind CSS v4 with CSS custom properties for theming
- RTL-aware styles (`.rtl` class applied when locale is fa-IR or other RTL locale)
- `cn()` utility from `@/core/utils/cn` for conditional classNames
- `clsx` for conditional class merging

### 5.4 State Management
- **Zustand** stores: `auth`, `ui`, `notifications`, `navigation`
- **TanStack Query** for server state (API caching, refetching)
- **React Hook Form** for form handling with Zod validation
- **React Context** for theme, locale provider

### 5.5 Error Handling
- All API errors caught and displayed via `sonner` toast notifications
- Error messages localized via i18next
- Form validation errors displayed inline
- Graceful degradation when backend unavailable

### 5.6 Security Practices
- **Never log tokens** to console or local storage
- JWT tokens stored in httpOnly cookies (handled by backend)
- Auth interceptor refreshes tokens transparently
- 401 responses trigger silent re-auth
- No email/SMS sent directly from frontend (handled by Messaging service)
- CSRF tokens handled by fetch headers

### 5.7 Internationalization
- **15 supported locales:** en, fa, de, fr, es, ar, ru, zh, ja, ko, hi, tr, az, ku, pt
- RTL support for Persian (fa) and Arabic (ar)
- Direction-aware layout (no hardcoded left/right)
- Date/number formatting via date-fns with locale awareness

## 6. API Client

**Location:** `src/lib/api.ts`

**Configuration:**
- Base URL: `http://localhost:5001` (development) or production API domain
- Auth interceptor: Attaches access token to Authorization header
- Token refresh: Automatic on 401 response
- Error handling: Centralized error mapping
- Timeout: 30 seconds per request

**Key endpoints used:**
- `POST /auth/signin` — Email/mobile password login
- `POST /auth/refresh` — Refresh access token
- `POST /auth/signout` — Sign out and revoke refresh token
- `GET /identity/profile` — Get current user profile
- `PUT /identity/profile` — Update profile
- `POST /auth/password/change` — Change password
- `POST /auth/password/reset/request` — Password reset request
- `POST /auth/password/reset/confirm` — Password reset confirm
- `POST /auth/mfa/setup` — MFA setup
- `POST /auth/mfa/verify` — MFA verification
- `POST /auth/mfa/disable` — Disable MFA
- `GET /auth/sessions` — Get active sessions
- `GET /auth/devices` — Get trusted devices

## 7. TanStack Query Configuration

**Location:** `src/lib/query-client.ts`

**Defaults:**
- Refetch on window focus: true
- Retry failed requests: 2 times
- Cache time: 5 minutes (300000ms)
- Stale time: 1 minute (60000ms)
- Refetch interval: disabled for forms

**Query keys:** Use `['key', id]` pattern for consistency.

## 8. Stores (Zustand)

**Stores defined in `src/store/index.ts`:**

| Store | Purpose |
|---|---|
| `auth` | User auth state: user, tokens, isAuthenticated, login/logout |
| `ui` | UI state: theme, sidebarOpen, notifications, reducedMotion |
| `notifications` | Toast notifications management |
| `navigation` | Current route, breadcrumb state |

**Store patterns:**
- `useAuthStore.getState()` — access state
- `useAuthStore.setState()` — update state
- `useAuthStore.persist()` — persist to localStorage (configured)

## 9. Form Validation

**All forms use:**
- **React Hook Form** with `zodResolver` for Zod validation
- **Profile schema:** displayName, firstName, lastName, bio, website, location, phoneNumber, dateOfBirth, gender, pronouns, twitter, linkedin, github
- **Password schema:** min 8 chars, max 128 chars
- **MFA code:** exactly 6 digits
- **Email:** valid email format
- **Username:** 3-30 chars, alphanumeric + underscore

## 10. Testing

**Test runner:** Jest (backend standard) / Vitest (frontend standard)

**Required tests for each module:**
- Unit tests for services and utilities
- Integration tests for API client
- Component tests for critical UI (forms, modals, navigation)
- E2E flows: login → profile → settings

**Test organization:**
```
/modules/<name>/tests/
  └── <action-name>/
      ├── <action-name>.service.spec.ts
      └── fixtures/
```

## 11. Known Issues / TODOs

- [ ] Add unit tests for all service files
- [ ] Add integration tests for API endpoints
- [ ] Implement real data export functionality
- [ ] Add two-factor recovery code backup flow
- [ ] Implement passkey WebAuthn integration
- [ ] Add device trust persistence
- [ ] Internationalize all remaining error messages

## 12. Development Commands

```bash
# Install dependencies
bun install

# Development server
bun run dev

# Build
bun run build

# Type check
bun run typecheck

# Lint
bun run lint

# Format
bun run format

# Test
bun test

# Lint + typecheck + test
bun run check
```

## 13. Release History

Please follow semantic versioning and update:
- `package.json` version
- `CHANGELOG.md`
- This file when module structure changes

Current version: See `package.json`