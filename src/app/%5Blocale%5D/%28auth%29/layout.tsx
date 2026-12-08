import type { ReactNode } from 'react';
import { AuthLayout } from '@/layouts/auth/AuthLayout';

export default function AuthRouteGroupLayout({ children }: { children: ReactNode }) {
  return <AuthLayout>{children}</AuthLayout>;
}
