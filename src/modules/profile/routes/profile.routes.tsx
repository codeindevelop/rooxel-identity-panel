'use client';

import * as React from 'react';
import { Profile } from '../Profile';
import { RouteConfig } from '@/routes/types';
import { User } from '@solar-icons/react';

/**
 * Profile module routes
 * Profile routes require authentication and use the main layout
 */
export const profileRoutes: RouteConfig[] = [
  {
    path: '/profile',
    element: <Profile />,
    id: 'profile.index',
    label: 'navigation.profile',
    icon: User,
    layout: 'main',
    requiresAuth: true,
    meta: {
      title: 'navigation.profile',
      description: 'profile.description',
    },
  },
];

/**
 * Profile route group
 */
export const profileRouteGroup = {
  id: 'profile',
  title: 'navigation.profile',
  routes: profileRoutes,
  order: 2,
};