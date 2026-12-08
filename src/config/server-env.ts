import { randomBytes } from 'node:crypto';

/**
 * Strictly server-only environment access.
 *
 * This module should only be invoked by Server Components, Server Actions,
 * Route Handlers, NextAuth (`src/auth.ts`), or `src/proxy.ts`.
 */

const globalForSecret = globalThis as typeof globalThis & {
  __rooxelEphemeralAuthSecret?: string;
};

/**
 * Returns the validated `MAIN_API_SERVER` origin without trailing slashes,
 * or `null` when `MAIN_API_SERVER` is unset or invalid so public and auth pages
 * still render cleanly without crashing the application.
 */
export function getMainApiServerUrl(): string | null {
  if (typeof window !== 'undefined') {
    return null;
  }
  const raw = process.env.MAIN_API_SERVER?.trim();
  if (!raw) {
    return null;
  }

  try {
    const url = new URL(raw);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return null;
    }
    return url.toString().replace(/\/+$/, '');
  } catch {
    return null;
  }
}

export function isMainApiServerConfigured(): boolean {
  return getMainApiServerUrl() !== null;
}

/**
 * Resolves the Auth.js signing/encryption secret exclusively on the server.
 * Falls back to a process-scoped cryptographically random secret during build
 * or local evaluation when `AUTH_SECRET` is omitted from the environment.
 */
export function getAuthSecret(): string {
  const envSecret = process.env.AUTH_SECRET?.trim() || process.env.NEXTAUTH_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }

  if (!globalForSecret.__rooxelEphemeralAuthSecret) {
    try {
      globalForSecret.__rooxelEphemeralAuthSecret = randomBytes(32).toString('hex');
    } catch {
      globalForSecret.__rooxelEphemeralAuthSecret = 'rooxel-fallback-auth-secret-key-32bytes';
    }
  }
  return globalForSecret.__rooxelEphemeralAuthSecret;
}
