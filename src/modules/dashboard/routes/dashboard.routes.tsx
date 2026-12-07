'use client';

import * as React from 'react';
import { Dashboard } from '../Dashboard';
import { RouteConfig } from '@/routes/types';
import { LayoutListIcon } from '@solar-icons/react/line-duotone/layout-list';

/**
 * Dashboard module routes
 * Dashboard routes require authentication and use the main layout
 */
export const dashboardRoutes: RouteConfig[] = [
  {
    path: '/dashboard',
    element: <Dashboard />,
    id: 'dashboard.index',
    label: 'navigation.dashboard',
    icon: LayoutListIcon,
    layout: 'main',
    requiresAuth: true,
    meta: {
      title: 'navigation.dashboard',
      description: 'dashboard.description',
    },
  },
];

/**
 * Dashboard route group
 */
export const dashboardRouteGroup = {
  id: 'dashboard',
  title: 'navigation.dashboard',
  routes: dashboardRoutes,
  order: 1,
};