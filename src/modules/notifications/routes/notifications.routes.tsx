import type { RouteConfig, RouteGroup } from '@/routes/types';
import { BellIcon } from '@/core/icons';

export const notificationsRoutes: RouteConfig[] = [
  {
    path: '/notifications',
    id: 'notifications.index',
    label: 'navigation.notifications',
    icon: BellIcon,
    layout: 'main',
    requiresAuth: true,
    meta: {
      title: 'navigation.notifications',
      description: 'notifications.description',
      badgeCountKey: 'notifications',
    },
  },
];

export const notificationsRouteGroup: RouteGroup = {
  id: 'notifications',
  title: 'navigation.notifications',
  icon: BellIcon,
  routes: notificationsRoutes,
  order: 7,
};
