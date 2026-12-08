import type { RouteConfig, RouteGroup } from '@/routes/types';
import { UserIdIcon } from '@/core/icons';

export const accountRoutes: RouteConfig[] = [
  {
    path: '/account',
    id: 'account.index',
    label: 'navigation.account',
    icon: UserIdIcon,
    layout: 'main',
    requiresAuth: true,
    meta: {
      title: 'navigation.account',
      description: 'account.accountSettingsDescription',
    },
  },
];

export const accountRouteGroup: RouteGroup = {
  id: 'account',
  title: 'navigation.account',
  icon: UserIdIcon,
  routes: accountRoutes,
  order: 3,
};