'use client';

import { routeRegistry, createRouteGroup } from './registry';
import { authRoutes } from '@/modules/auth/routes/auth.routes';
import { dashboardRoutes } from '@/modules/dashboard/routes/dashboard.routes';
import { profileRoutes } from '@/modules/profile/routes/profile.routes';
import { accountRoutes } from '@/modules/account/routes/account.routes';
import { securityRoutes } from '@/modules/security/routes/security.routes';
import { settingsRoutes } from '@/modules/settings/routes/settings.routes';
import { coreRoutes } from './core.routes';

/**
 * Register every module's routes with the central registry.
 *
 * Called exactly once at module load (imported by `src/app/App.tsx`), before
 * the router renders. Idempotent so tests can import it freely.
 */
let registered = false;

export function registerAllRoutes(): void {
  if (registered) return;
  registered = true;

  routeRegistry.register(authRoutes);
  routeRegistry.register(dashboardRoutes);
  routeRegistry.register(profileRoutes);
  routeRegistry.register(accountRoutes);
  routeRegistry.register(securityRoutes);
  routeRegistry.register(settingsRoutes);
  routeRegistry.register(coreRoutes);

  // Navigation grouping for the dashboard shell's secondary sidebar.
  routeRegistry.registerGroup(createRouteGroup('dashboard', 'navigation.dashboard', dashboardRoutes, 1));
  routeRegistry.registerGroup(createRouteGroup('profile', 'navigation.profile', profileRoutes, 2));
  routeRegistry.registerGroup(createRouteGroup('account', 'navigation.account', accountRoutes, 3));
  routeRegistry.registerGroup(createRouteGroup('security', 'navigation.security', securityRoutes, 4));
  routeRegistry.registerGroup(createRouteGroup('settings', 'navigation.settings', settingsRoutes, 5));
}

export { routeRegistry };
export { ProtectedRoute, PublicOnlyRoute } from './guards';
export type { RouteConfig, RouteGroup, NavigationItem, RouteRegistry } from './types';
