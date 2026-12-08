'use client';

import * as React from 'react';
import { Error404 } from '@/core/pages/Error404';
import { Error500 } from '@/core/pages/Error500';
import type { RouteConfig } from './types';

/**
 * Core application routes (error pages, etc.)
 * These are standalone routes that don't belong to a specific feature module
 */
export const coreRoutes: RouteConfig[] = [
  {
    path: '/404',
    element: <Error404 />,
    id: 'core.404',
    layout: 'default',
    meta: {
      title: 'errors.notFound',
      hideInNav: true,
    },
  },
  {
    path: '/500',
    element: <Error500 />,
    id: 'core.500',
    layout: 'default',
    meta: {
      title: 'errors.serverError',
      hideInNav: true,
    },
  },
  {
    path: '*',
    element: <React.Fragment />,
    id: 'core.catch-all',
    layout: 'default',
    meta: {
      hideInNav: true,
    },
  },
];