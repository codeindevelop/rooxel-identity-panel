import type { SupportedHttpErrorCode } from '@/core/pages/ErrorPage';
import type { RouteConfig } from './types';

const HTTP_ERROR_CODES: SupportedHttpErrorCode[] = [
  400,
  401,
  403,
  404,
  408,
  429,
  500,
  502,
  503,
];

export const coreRoutes: RouteConfig[] = [
  ...HTTP_ERROR_CODES.map((code) => ({
    path: `/${code}`,
    id: `core.${code}`,
    layout: 'default' as const,
    meta: {
      title: `errors.http.${code}.title`,
      hideInNav: true,
    },
  })),
  {
    path: '/activity',
    id: 'core.activity',
    layout: 'main',
    requiresAuth: true,
    meta: {
      title: 'navigation.activity',
      hideInNav: true,
    },
  },
  {
    path: '/devices',
    id: 'core.devices',
    layout: 'main',
    requiresAuth: true,
    meta: {
      title: 'navigation.devices',
      hideInNav: true,
    },
  },
  {
    path: '/api-keys',
    id: 'core.api-keys',
    layout: 'main',
    requiresAuth: true,
    meta: {
      title: 'navigation.apiKeys',
      hideInNav: true,
    },
  },
  {
    path: '/team',
    id: 'core.team',
    layout: 'main',
    requiresAuth: true,
    meta: {
      title: 'navigation.team',
      hideInNav: true,
    },
  },
];