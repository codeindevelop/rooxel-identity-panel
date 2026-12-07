'use client';

import * as React from 'react';
import { AccountSettings } from '../AccountSettings';
import { RouteConfig } from '@/routes/types';
import { Settings } from '@solar-icons/react';

/**
 * Account module routes
 * Account routes require authentication and use the main layout
 */
export const accountRoutes: RouteConfig[] = [
  {
    path: '/account',
    element: <AccountSettings />,
    id: 'account.index',
    label: 'navigation.account',
    icon: Settings,
    layout: 'main',
    requiresAuth: true,
    meta: {
      title: 'navigation.account',
      description: 'account.description',
    },
  },
];

/**
 * Account route group
 */
export const accountRouteGroup = {
  id: 'account',
  title: 'navigation.account',
  routes: accountRoutes,
  order: 3,
};