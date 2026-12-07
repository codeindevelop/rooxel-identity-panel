'use client';

import * as React from 'react';
import { Outlet } from 'react-router';
import { cn } from '@/core/utils/cn';

interface AuthLayoutProps {
  children?: React.ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-background flex">
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {children || <Outlet />}
        </div>
      </main>
    </div>
  );
}