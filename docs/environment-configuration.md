# Environment Configuration

Client and server environment variables in the Next.js App Router runtime are separated cleanly: public client configuration is validated with Zod in `src/config/env.ts` using static `process.env.NEXT_PUBLIC_*` property lookups, while proxy origins remain server-only in `next.config.ts`.

---

## 1. Tracked Template (`.env.example`)

```ini
NEXT_PUBLIC_API_BASE_URL=
API_PROXY_TARGET=
NEXT_PUBLIC_APP_ENV=
NEXT_PUBLIC_APP_NAME=
NEXT_PUBLIC_QUERY_DEVTOOLS=
```

Copy `.env.example` to `.env` for local development (or set explicit overrides). Blank values resolve to the validated defaults below. Only `.env.example` is tracked in git; `.env` and `.env.*` are excluded by `.gitignore`.

---

## 2. Variable Reference

| Variable | Visibility | Consumer | Default | Purpose |
|---|---|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | Browser-inlined | `src/config/env.ts`, `next.config.ts` | `/api` | Prefix applied by `src/lib/api/request.ts` (`apiBaseUrl`) to every API request. Use `/api` with Next.js `rewrites()` or an absolute API URL in standalone deployments. |
| `API_PROXY_TARGET` | Server-only | `next.config.ts` (`rewrites()`) | `http://localhost:5001` | Target origin for Next.js `/api/:path*` proxy rewrites when `NEXT_PUBLIC_API_BASE_URL` starts with `/`. Never shipped into browser bundles. |
| `NEXT_PUBLIC_APP_ENV` | Browser-inlined | `src/config/env.ts` | `development` | Public runtime label (`'development' \| 'production'`). |
| `NEXT_PUBLIC_APP_NAME` | Browser-inlined | `src/config/env.ts` | `ROOXEL Identity Panel` | Public application display name. |
| `NEXT_PUBLIC_QUERY_DEVTOOLS` | Browser-inlined | `src/config/env.ts` | `false` | Boolean string (`true`/`1` or `false`/`0`) validated at startup. *(Note: `AppProviders.tsx` does not currently render `<ReactQueryDevtools />`.)* |

---

## 3. Rules & Security Constraints

1. **Static `process.env.NEXT_PUBLIC_*` reads only in `src/config/env.ts` and `next.config.ts`:** Next.js inlines `NEXT_PUBLIC_*` expressions statically at compile time; never access dynamic keys (`process.env[key]`) or scatter `process.env.NEXT_PUBLIC_*` across feature modules. Feature code imports `{ env, apiBaseUrl, appName }` from `@/config/env` (`@config/env`).
2. **No hardcoded backend hosts:** `next.config.ts` reads `NEXT_PUBLIC_API_BASE_URL` and `API_PROXY_TARGET` from environment configuration.
3. **No secrets in public browser variables:** All `NEXT_PUBLIC_*` values are embedded into client JavaScript bundles. OAuth client secrets, signing keys, database credentials, and internal origins belong strictly on the server/backend without `NEXT_PUBLIC_`.
4. **Production Builds (`next build`):** If a shell or CI environment sets `NODE_ENV=development`, run `NODE_ENV=production npm run build` so Next.js generates an optimized production build consistently.
