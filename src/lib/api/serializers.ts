import type { QueryParams, QueryValue } from './types';

/**
 * Request serialisation helpers.
 *
 * Kept separate from `request.ts` so the URL/body rules are unit-testable
 * without touching the network.
 */

/** Version segment appended to `VITE_API_BASE_URL` (Main API is URI-versioned). */
export const API_VERSION = 'v1';

/**
 * Flatten a query object into a query string.
 *
 * - `undefined` and `null` are omitted entirely (never `key=undefined`).
 * - Arrays are repeated: `{ tag: ['a', 'b'] }` → `tag=a&tag=b`.
 * - Booleans and numbers are stringified.
 * - Values are URL-encoded.
 */
export function serializeQuery(query?: QueryParams): string {
  if (!query) return '';

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item === undefined || item === null) continue;
        params.append(key, String(item));
      }
      continue;
    }
    params.append(key, String(value as Exclude<QueryValue, null | undefined | ReadonlyArray<string | number>>));
  }

  const serialised = params.toString();
  return serialised ? `?${serialised}` : '';
}

/**
 * Build the final request URL.
 *
 * `VITE_API_BASE_URL` (default `/api`) + `/v1` + `path` + query, e.g.
 * `/api` + `/v1` + `/auth/me` → `/api/v1/auth/me`, which matches the
 * `setGlobalPrefix('api')` + `VersioningType.URI` configuration of Main API.
 */
export function buildUrl(baseUrl: string, path: string, query?: QueryParams): string {
  const normalisedBase = baseUrl.replace(/\/+$/, '');
  const normalisedPath = path.startsWith('/') ? path : `/${path}`;
  return `${normalisedBase}/${API_VERSION}${normalisedPath}${serializeQuery(query)}`;
}

/** JSON body serialiser that returns `undefined` when there is nothing to send. */
export function serialiseBody(body: unknown): string | undefined {
  if (body === undefined || body === null) return undefined;
  return JSON.stringify(body);
}
