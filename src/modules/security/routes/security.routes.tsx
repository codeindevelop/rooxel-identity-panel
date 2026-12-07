'use client';

import * as React from 'react';
import { SecuritySettings } from '../SecuritySettings';
import { RouteConfig } from '@/routes/types';
import { ShieldIcon } from '@solar-icons/react/line-duotone/shield';

/**
 * Security module routes
 * Security routes require authentication and use the main layout
 */
export const securityRoutes: RouteConfig[] = [
  {
    path: '/security',
    element: <SecuritySettings />,
    id: 'security.index',
    label: 'navigation.security',
    icon: ShieldIcon,
    layout: 'main',
    requiresAuth: true,
    meta: {
      title: 'navigation.security',
      description: 'security.description',
    },
  },
];

/**
 * Security route group
 */
export const securityRouteGroup = {
  id: 'security',
  title: 'navigation.security',
  routes: securityRoutes,
  order: 4,
};