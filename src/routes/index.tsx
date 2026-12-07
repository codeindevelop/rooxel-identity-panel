'use client';

import * as React from 'react';
import { Navigate } from 'react-router';
import { routeRegistry, createRouteGroup } from './registry';
import { authRoutes } from '@/modules/auth/routes/auth.routes';
import { dashboardRoutes } from '@/modules/dashboard/routes/dashboard.routes';
import { profileRoutes } from '@/modules/profile/routes/profile.routes';
import { accountRoutes } from '@/modules/account/routes/account.routes';
import { securityRoutes } from '@/modules/security/routes/security.routes';
import { settingsRoutes } from '@/modules/settings/routes/settings.routes';
import { coreRoutes } from './core.routes';
import { RouteConfig } from './types';
import { Home } from '@solar-icons/react';

/**
 * Register all module routes with the central registry
 * This function is called during app initialization
 */
export function registerAllRoutes(): void {
  // Register auth routes
  routeRegistry.register(authRoutes);

  // Register dashboard routes
  routeRegistry.register(dashboardRoutes);

  // Register profile routes
  routeRegistry.register(profileRoutes);

  // Register account routes
  routeRegistry.register(accountRoutes);

  // Register security routes
  routeRegistry.register(securityRoutes);

  // Register settings routes
  routeRegistry.register(settingsRoutes);

  // Register core routes
  routeRegistry.register(coreRoutes);

  // Register route groups for navigation organization
  routeRegistry.registerGroup(
    createRouteGroup('auth', 'auth.title', authRoutes, 0)
  );
  routeRegistry.registerGroup(
    createRouteGroup('dashboard', 'navigation.dashboard', dashboardRoutes, 1)
  );
  routeRegistry.registerGroup(
    createRouteGroup('profile', 'navigation.profile', profileRoutes, 2)
  );
  routeRegistry.registerGroup(
    createRouteGroup('account', 'navigation.account', accountRoutes, 3)
  );
  routeRegistry.registerGroup(
    createRouteGroup('security', 'navigation.security', securityRoutes, 4)
  );
  routeRegistry.registerGroup(
    createRouteGroup('settings', 'navigation.settings', settingsRoutes, 5)
  );
}

/**
 * Get all routes formatted for React Router
 * Used by App.tsx to render routes dynamically
 */
export function getAllRoutes(): RouteConfig[] {
  return routeRegistry.getRoutes();
}

/**
 * Get routes grouped by layout
 */
export function getRoutesByLayout(layout: 'main' | 'auth' | 'public' | 'default'): RouteConfig[] {
  return routeRegistry.getRoutesByLayout(layout);
}

/**
 * Get navigation items for the main sidebar
 */
export function getMainNavigationItems() {
  return routeRegistry.getNavigationItems();
}

/**
 * Get public-only routes
 */
export function getPublicRoutes(): RouteConfig[] {
  return routeRegistry.getPublicRoutes();
}

/**
 * Get authenticated routes
 */
export function getAuthRoutes(): RouteConfig[] {
  return routeRegistry.getAuthRoutes();
}

/**
 * Protected route wrapper component
 */
interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  // This will be implemented with the actual auth store
  // For now, render children - actual auth check happens in App.tsx
  return <>{children}</>;
}

/**
 * Public-only route wrapper component
 */
interface PublicOnlyRouteProps {
  children: React.ReactNode;
}

export function PublicOnlyRoute({ children }: PublicOnlyRouteProps) {
  // This will be implemented with the actual auth store
  // For now, render children - actual auth check happens in App.tsx
  return <>{children}</>;
}

/**
 * Catch-all redirect for unmatched routes
 */
export const CatchAllRedirect = () => <Navigate to="/404" replace />;