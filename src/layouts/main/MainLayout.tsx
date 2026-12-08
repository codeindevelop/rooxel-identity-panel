'use client';

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { registerAllRoutes, routeRegistry } from '@/routes';
import { MainHeader } from './MainHeader';
import { MobileSidebar } from './MobileSidebar';
import { PrimarySidebar } from './PrimarySidebar';
import { SecondarySidebar } from './SecondarySidebar';

interface MainLayoutProps {
  children: React.ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const { t } = useTranslation();
  const pathname = usePathname() || '/dashboard';
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  registerAllRoutes();
  const groups = routeRegistry.getGroupedNavigation();

  const matchedGroup = React.useMemo(() => {
    return (
      groups.find((group) =>
        group.routes.some(
          (route) =>
            pathname === route.path || pathname.startsWith(`${route.path}/`)
        )
      ) ?? groups[0]
    );
  }, [groups, pathname]);

  const [manualSelection, setManualSelection] = React.useState<{
    pathname: string;
    groupId: string;
  } | null>(null);

  const selectedGroupId =
    manualSelection?.pathname === pathname
      ? manualSelection.groupId
      : (matchedGroup?.id ?? 'overview');

  const activeGroup =
    groups.find((group) => group.id === selectedGroupId) ?? matchedGroup ?? groups[0];

  const matchedRoute = activeGroup?.routes.find(
    (route) => pathname === route.path || pathname.startsWith(`${route.path}/`)
  );

  const pageTitle = matchedRoute?.label
    ? t(matchedRoute.label)
    : activeGroup?.title
      ? t(activeGroup.title)
      : t('navigation.dashboard');

  const handleSelectGroup = (groupId: string) => {
    const targetGroup = groups.find((g) => g.id === groupId);
    const firstRoute =
      targetGroup?.routes.find((r) => r.meta?.hideInNav !== true) ??
      targetGroup?.routes[0];
    setManualSelection({
      pathname: firstRoute?.path ?? pathname,
      groupId,
    });
    if (firstRoute && pathname !== firstRoute.path) {
      router.push(firstRoute.path);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      <PrimarySidebar
        groups={groups}
        activeGroupId={activeGroup?.id ?? ''}
        onSelectGroup={handleSelectGroup}
      />

      <SecondarySidebar activeGroup={activeGroup} />

      <MobileSidebar
        open={mobileMenuOpen}
        onOpenChange={setMobileMenuOpen}
        groups={groups}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <MainHeader
          pageTitle={pageTitle}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}