import type { ReactNode } from 'react';
import { PublicOnlyRoute } from '@/routes/guards';

export default function GuestOnlyLayout({ children }: { children: ReactNode }) {
  return <PublicOnlyRoute>{children}</PublicOnlyRoute>;
}
