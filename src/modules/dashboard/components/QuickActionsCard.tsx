'use client';

import { useTranslations } from 'next-intl';
import { AppIcon, type SolarIconName } from '@/core/icons';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { cn } from '@/core/utils/cn';
import type { CanonicalPathname } from '@/i18n';
import { Link } from '@/i18n/navigation';

export function QuickActionsCard() {
  const t = useTranslations();

  const actions: Array<{
    label: string;
    href: CanonicalPathname;
    icon: SolarIconName;
    color: string;
  }> = [
    {
      label: t('navigation.profile'),
      href: '/profile',
      icon: 'user',
      color: 'bg-primary/10 text-primary',
    },
    {
      label: t('navigation.security'),
      href: '/security',
      icon: 'shield',
      color: 'bg-teal-500/10 text-teal-600 dark:text-teal-400',
    },
    {
      label: t('navigation.account'),
      href: '/account',
      icon: 'userId',
      color: 'bg-[#398BFE]/10 text-[#398BFE]',
    },
    {
      label: t('navigation.sessions'),
      href: '/sessions',
      icon: 'layers',
      color: 'bg-[#FFC000]/15 text-amber-600 dark:text-[#FFC000]',
    },
    {
      label: t('navigation.settings'),
      href: '/settings',
      icon: 'settings',
      color: 'bg-muted text-foreground',
    },
    {
      label: t('navigation.notifications'),
      href: '/notifications',
      icon: 'bell',
      color: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AppIcon name="chart" className="size-4" />
          {t('dashboard.quickActions')}
        </CardTitle>
        <CardDescription>{t('dashboard.quickActionsDescription')}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {actions.map((action) => (
            <Button
              key={action.href}
              variant="outline"
              asChild
              className="h-24 flex-col justify-center gap-2"
            >
              <Link href={action.href}>
                <div className={cn('rounded-xl p-2.5', action.color)}>
                  <AppIcon name={action.icon} className="size-5" />
                </div>
                <span className="text-center text-xs font-medium">{action.label}</span>
              </Link>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
