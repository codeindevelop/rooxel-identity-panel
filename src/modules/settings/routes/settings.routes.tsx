import type { RouteConfig, RouteGroup } from '@/routes/types';
import { SettingsIcon } from '@/core/icons';

export const settingsRoutes: RouteConfig[] = [
  {
    path: '/settings',
    id: 'settings.index',
    label: 'navigation.settings',
    icon: SettingsIcon,
    layout: 'main',
    requiresAuth: true,
    meta: {
      title: 'navigation.settings',
      description: 'settings.settingsDescription',
    },
  },
];

export const settingsRouteGroup: RouteGroup = {
  id: 'settings',
  title: 'navigation.settings',
  icon: SettingsIcon,
  routes: settingsRoutes,
  order: 6,
};