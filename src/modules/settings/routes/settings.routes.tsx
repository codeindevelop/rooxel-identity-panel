'use client';

import { Settings as SettingsComponent } from '../Settings';
import type { RouteConfig } from '@/routes/types';
import { SettingsIcon as CogIcon } from '@solar-icons/react/line-duotone/settings';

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