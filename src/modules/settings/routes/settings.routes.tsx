'use client';

import * as React from 'react';
import { Settings as SettingsComponent } from '../Settings';
import { RouteConfig } from '@/routes/types';
import { CogIcon } from '@solar-icons/react/line-duotone/cog';

/**
 * Settings module routes
 * Settings routes require authentication and use the main layout
 */
export const settingsRoutes: RouteConfig[] = [
  {
    path: '/settings',
    element: <SettingsComponent />,
    id: 'settings.index',
    label: 'navigation.settings',
    icon: CogIcon,
    layout: 'main',
    requiresAuth: true,
    meta: {
      title: 'navigation.settings',
      description: 'settings.description',
    },
  },
];

/**
 * Settings route group
 */
export const settingsRouteGroup = {
  id: 'settings',
  title: 'navigation.settings',
  routes: settingsRoutes,
  order: 5,
};