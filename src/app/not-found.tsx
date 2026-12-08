import Link from 'next/link';
import { fontVariablesClassName } from '@/core/fonts';
import { AppIcon } from '@/core/icons';
import { Button } from '@/core/ui/button';
import { DEFAULT_LOCALE } from '@/i18n';
import { getLocalizedHref } from '@/routes/classification';

export default function RootNotFoundPage() {
  const signInHref = getLocalizedHref('/signin', DEFAULT_LOCALE);

  return (
    <html lang="fa" dir="rtl" className={fontVariablesClassName} data-theme-mode="light" data-accent="blue">
      <body className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground antialiased">
        <div className="w-full max-w-md space-y-6 text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-muted text-foreground">
            <AppIcon name="search" className="size-8" />
          </div>
          <div className="space-y-2">
            <p className="text-6xl font-bold tracking-tight text-muted-foreground">۴۰۴</p>
            <h1 className="text-2xl font-bold tracking-tight">صفحه مورد نظر یافت نشد</h1>
            <p className="text-sm text-muted-foreground">
              نشانی درخواستی در پنل هویت روکسل وجود ندارد یا جابه‌جا شده است.
            </p>
          </div>
          <Button asChild size="lg">
            <Link href={signInHref}>
              <AppIcon name="home" className="me-2 size-4" />
              بازگشت به ورود
            </Link>
          </Button>
        </div>
      </body>
    </html>
  );
}
