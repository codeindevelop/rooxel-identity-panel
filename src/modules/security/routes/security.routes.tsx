import type { RouteConfig, RouteGroup } from '@/routes/types';
import { ShieldIcon } from '@/core/icons';

export const securityRoutes: RouteConfig[] = [
  {
    path: '/security',
    id: 'security.index',
    label: 'navigation.security',
    icon: ShieldIcon,
    layout: 'main',
    requiresAuth: true,
    meta: {
      title: 'navigation.security',
      description: 'security.securitySettingsDescription',
    },
  },
];

export const securityRouteGroup: RouteGroup = {
  id: 'security',
  title: 'navigation.security',
  icon: ShieldIcon,
  routes: securityRoutes,
  order: 4,
};