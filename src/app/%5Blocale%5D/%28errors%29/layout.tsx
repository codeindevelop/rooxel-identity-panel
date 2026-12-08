import type { ReactNode } from 'react';
import { PublicLayout } from '@/layouts/public/PublicLayout';

export default function ErrorsLayout({ children }: { children: ReactNode }) {
  return <PublicLayout>{children}</PublicLayout>;
}
