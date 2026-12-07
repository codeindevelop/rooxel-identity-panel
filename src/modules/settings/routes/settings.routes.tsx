'use client';

import * as React from 'react';
import { Settings as SettingsComponent } from '../Settings';
import { RouteConfig } from '@/routes/types';
import { Cog } from '@solar-icons/react';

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
    icon: Cog,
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