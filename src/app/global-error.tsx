'use client';

import { fontVariablesClassName } from '@/core/fonts';
import { AppIcon } from '@/core/icons';
import { Button } from '@/core/ui/button';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ reset }: GlobalErrorProps) {
  return (
    <html lang="fa" dir="rtl" className={fontVariablesClassName} data-theme-mode="light" data-accent="blue">
      <body className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground antialiased">
        <div className="w-full max-w-md space-y-6 text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <AppIcon name="server" className="size-8" />
          </div>
          <div className="space-y-2">
            <p className="text-6xl font-bold tracking-tight text-destructive">۵۰۰</p>
            <h1 className="text-2xl font-bold tracking-tight">خطای غیرمنتظره سامانه</h1>
            <p className="text-sm text-muted-foreground">
              در بارگزاری پنل مشکلی رخ داد. لطفاً دوباره تلاش کنید.
            </p>
          </div>
          <Button type="button" size="lg" onClick={() => reset()}>
            <AppIcon name="refresh" className="me-2 size-4" />
            تلاش مجدد
          </Button>
        </div>
      </body>
    </html>
  );
}
