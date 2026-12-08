import type { ReactNode } from 'react';
import { MainLayout } from '@/layouts/main/MainLayout';
import { ProtectedRoute } from '@/routes/guards';

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute>
      <MainLayout>{children}</MainLayout>
    </ProtectedRoute>
  );
}
