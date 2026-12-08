import { z } from 'zod';

/**
 * Typed, validated client-safe environment configuration.
 *
 * Every variable prefixed with `NEXT_PUBLIC_` is embedded into browser bundles
 * via static property access (`process.env.NEXT_PUBLIC_*`).
 *
 * SECURITY RULE:
 *  - Server-only secrets and backend origins (`MAIN_API_SERVER`, `AUTH_SECRET`)
 *    MUST live in `src/config/server-env.ts` and must NEVER be added here or
 *    prefixed with `NEXT_PUBLIC_`.
 */

const booleanish = (defaultValue: boolean) =>
  z
    .string()
    .optional()
    .transform((value) => {
      if (value === undefined || value === '') return defaultValue;
      return value === 'true' || value === '1';
    });

const normalizeSiteUrl = (value: string): string => value.trim().replace(/\/+$/, '');

const envSchema = z.object({
  /** Canonical public site URL defaulting to https://rooxel.space. */
  NEXT_PUBLIC_SITE_URL: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value && value.length > 0 ? value : 'https://rooxel.space'))
    .pipe(z.string().url('NEXT_PUBLIC_SITE_URL must be a valid URL'))
    .transform(normalizeSiteUrl),

  /** Application display name used in document titles, PWA manifest, and alerts. */
  NEXT_PUBLIC_APP_NAME: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value && value.length > 0 ? value : 'ROOXEL Identity Panel')),

  /** Runtime flavour: development bundles may surface extra diagnostics. */
  NEXT_PUBLIC_APP_ENV: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value === 'production' ? 'production' : 'development'))
    .pipe(z.enum(['development', 'production'])),

  /** Toggle the TanStack Query devtools overlay. */
  NEXT_PUBLIC_QUERY_DEVTOOLS: booleanish(false),

  /**
   * Policy flag indicating whether deployment network conditions warrant
   * showing a VPN troubleshooting tip during unreachable-API states.
   */
  NEXT_PUBLIC_VPN_ADVISORY_ENABLED: booleanish(false),
});

export type ClientEnv = z.infer<typeof envSchema>;

const normalizeEnvValue = (value: unknown): unknown =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

const rawEnv: Record<string, unknown> = {
  NEXT_PUBLIC_SITE_URL: normalizeEnvValue(process.env.NEXT_PUBLIC_SITE_URL),
  NEXT_PUBLIC_APP_NAME: normalizeEnvValue(process.env.NEXT_PUBLIC_APP_NAME),
  NEXT_PUBLIC_APP_ENV: normalizeEnvValue(process.env.NEXT_PUBLIC_APP_ENV),
  NEXT_PUBLIC_QUERY_DEVTOOLS: normalizeEnvValue(process.env.NEXT_PUBLIC_QUERY_DEVTOOLS),
  NEXT_PUBLIC_VPN_ADVISORY_ENABLED: normalizeEnvValue(process.env.NEXT_PUBLIC_VPN_ADVISORY_ENABLED),
};

const parsed = envSchema.safeParse(rawEnv);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
    .join('\n');
  throw new Error(
    `Invalid client environment configuration:\n${details}\n\n` +
      'Copy .env.example to .env and fix the variables listed above.'
  );
}

export const env: ClientEnv = parsed.data;

export const siteUrl = env.NEXT_PUBLIC_SITE_URL;
export const appName = env.NEXT_PUBLIC_APP_NAME;
export const vpnAdvisoryPolicyEnabled = env.NEXT_PUBLIC_VPN_ADVISORY_ENABLED;
export const apiBaseUrl = '/api';

