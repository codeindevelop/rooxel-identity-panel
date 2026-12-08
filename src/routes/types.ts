import type { ReactElement } from 'react';

/**
 * Route definition that follows ROOXEL feature-owned routing architecture
 * Each module owns its own route definitions
 */
export interface RouteConfig {
  /** Path segment for this route */
  path: string;
  /** Component to render */
  element: ReactElement;
  /** Route identifier for navigation */
  id: string;
  /** Human-readable label (i18n key) */
  label?: string;
  /** Icon component (will use Solar Icons) */
  icon?: React.ElementType;
  /** Whether this route requires authentication */
  requiresAuth?: boolean;
  /** Whether this route should be publicly accessible (redirects to dashboard if auth) */
  isPublicOnly?: boolean;
  /** Layout to wrap this route with */
  layout?: 'main' | 'auth' | 'public' | 'default';
  /** Children routes for nested routing */
  children?: RouteConfig[];
  /** Meta information */
  meta?: {
    title?: string;
    description?: string;
    hideInNav?: boolean;
  };
}

/**
 * Route group for organizing related routes
 */
export interface RouteGroup {
  id: string;
  title: string;
  routes: RouteConfig[];
  order?: number;
}

/**
 * Navigation item structure for sidebar/navbar
 */
export interface NavigationItem {
  id: string;
  label: string;
  href: string;
  icon?: React.ElementType;
  badge?: string | number;
  isActive?: boolean;
}

/**
 * Route registry that modules can register routes to
 */
export interface RouteRegistry {
  /** Get all registered routes */
  getRoutes(): RouteConfig[];
  /** Get routes by layout type */
  getRoutesByLayout(layout: 'main' | 'auth' | 'public' | 'default'): RouteConfig[];
  /** Get public routes */
  getPublicRoutes(): RouteConfig[];
  /** Get authenticated routes */
  getAuthRoutes(): RouteConfig[];
  /** Get navigation items */
  getNavigationItems(): NavigationItem[];
}