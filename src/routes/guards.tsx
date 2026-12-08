'use client';

import * as React from 'react';
import { Navigate, useLocation } from 'react-router';
import { useAuthStore } from '@/store';

/**
 * Route guards.
 *
 * Both guards read the session from the Zustand auth store (which is
 * persisted and rehydrated synchronously before the first render), so no
 * flash of the wrong screen occurs on a hard refresh.
 */

interface GuardProps {
  children: React.ReactNode;
}

/**
 * Requires an established session.
 *
 * Unauthenticated visitors are redirected to `/signin` and the attempted
 * destination is preserved in `state.from` so sign-in can return them there.
 */
export function ProtectedRoute({ children }: GuardProps) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/signin" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
}

/**
 * Only for visitors WITHOUT a session (sign-in, sign-up, recovery).
 * An authenticated user hitting these routes is sent to the dashboard.
 */
export function PublicOnlyRoute({ children }: GuardProps) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
