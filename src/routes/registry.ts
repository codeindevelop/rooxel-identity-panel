import type { RouteConfig, RouteGroup, NavigationItem, RouteRegistry } from './types';

/**
 * Centralized route registry for feature-owned routing
 * Modules register their routes here via their routes/ directory
 */
class RouteRegistryImpl implements RouteRegistry {
  private routes: RouteConfig[] = [];
  private routeGroups: RouteGroup[] = [];

  /**
   * Register a module's routes
   */
  register(moduleRoutes: RouteConfig[]): void {
    this.routes.push(...moduleRoutes);
  }

  /**
   * Register a route group for navigation organization
   */
  registerGroup(group: RouteGroup): void {
    this.routeGroups.push(group);
  }

  /**
   * Get all registered routes
   */
  getRoutes(): RouteConfig[] {
    return this.routes;
  }

  /**
   * Get routes filtered by layout
   */
  getRoutesByLayout(layout: 'main' | 'auth' | 'public' | 'default'): RouteConfig[] {
    return this.routes.filter((route) => route.layout === layout);
  }

  /**
   * Get public-only routes
   */
  getPublicRoutes(): RouteConfig[] {
    return this.routes.filter((route) => route.isPublicOnly === true);
  }

  /**
   * Get authenticated routes
   */
  getAuthRoutes(): RouteConfig[] {
    return this.routes.filter((route) => route.requiresAuth === true);
  }

  /**
   * Get navigation items for sidebar/navbar
   * Only includes routes with layout 'main' and not hidden in nav
   */
  getNavigationItems(): NavigationItem[] {
    const navRoutes = this.routes.filter(
      (route) =>
        route.layout === 'main' &&
        route.meta?.hideInNav !== true &&
        route.label
    );

    return navRoutes.map((route) => ({
      id: route.id,
      label: route.label!,
      href: route.path,
      icon: route.icon,
    }));
  }

  /**
   * Get navigation items grouped by route groups
   */
  getGroupedNavigation(): RouteGroup[] {
    return this.routeGroups.sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  /**
   * Clear all routes (useful for testing)
   */
  clear(): void {
    this.routes = [];
    this.routeGroups = [];
  }
}

/**
 * Singleton route registry instance
 * Modules import this to register their routes
 */
export const routeRegistry = new RouteRegistryImpl();

/**
 * Helper to create route configs with proper typing
 */
export function createRoutes(routes: RouteConfig[]): RouteConfig[] {
  return routes;
}

/**
 * Helper to create a route group
 */
export function createRouteGroup(
  id: string,
  title: string,
  routes: RouteConfig[],
  order?: number
): RouteGroup {
  return { id, title, routes, order };
}