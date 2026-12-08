'use client';

import { Link } from '@/i18n/navigation';

interface AuthBrandHeaderProps {
  title: string;
  description?: string;
}

export function AuthBrandHeader({ title, description }: AuthBrandHeaderProps) {
  return (
    <div className="mb-6 text-center">
      <Link
        href="/signin"
        className="mb-4 inline-flex items-center gap-2 text-2xl font-bold tracking-tight text-foreground"
      >
        <span className="inline-flex size-8 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground shadow-sm">
          RX
        </span>
        <span>ROOXEL</span>
      </Link>
      <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">{title}</h1>
      {description ? (
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      ) : null}
    </div>
  );
}
