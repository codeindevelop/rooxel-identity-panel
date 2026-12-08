'use client';

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { RefreshIcon } from '@/core/icons';
import { sanitizeCallbackUrl } from '@/lib/navigation/redirect';
import { useAuthSession } from '@/modules/auth';

interface GuardProps {
  children: React.ReactNode;
}

export function SessionLoadingScreen() {
  return (
    <div
      className="flex min-h-screen items-center justify-center bg-background"
      role="status"
      aria-live="polite"
    >
      <RefreshIcon className="h-8 w-8 animate-spin text-primary" aria-hidden />
      <span className="sr-only">Loading session...</span>
    </div>
  );
}

export function ProtectedRoute({ children }: GuardProps) {
  const { isAuthenticated, isResolvingSession } = useAuthSession();
  const pathname = usePathname();
  const router = useRouter();

  React.useEffect(() => {
    if (!isResolvingSession && !isAuthenticated) {
      const callbackUrl = sanitizeCallbackUrl(pathname, '/dashboard');
      router.replace(`/signin?callbackUrl=${encodeURIComponent(callbackUrl)}`);
    }
  }, [isResolvingSession, isAuthenticated, pathname, router]);

  if (isResolvingSession || !isAuthenticated) {
    return <SessionLoadingScreen />;
  }

  return <>{children}</>;
}

export function PublicOnlyRoute({ children }: GuardProps) {
  const { isAuthenticated, isResolvingSession } = useAuthSession();
  const router = useRouter();

  React.useEffect(() => {
    if (!isResolvingSession && isAuthenticated) {
      router.replace('/dashboard');
    }
  }, [isResolvingSession, isAuthenticated, router]);

  if (isResolvingSession || isAuthenticated) {
    return <SessionLoadingScreen />;
  }

  return <>{children}</>;
}
