'use client';

import * as React from 'react';
import { Outlet, NavLink, useLocation } from 'react-router';
import { cn } from '@/core/utils/cn';
import { Button } from '@/core/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/core/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/core/ui/dropdown-menu';
import { Separator } from '@/core/ui/separator';
import { useUIStore, useAuthStore } from '@/store';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard,
  User,
  Settings as SettingsIcon,
  Shield,
  LogOut,
} from '@solar-icons/react';
import { getLocaleDirection } from '@/i18n';
import i18n from '@/i18n';
import { Cog } from '@solar-icons/react';

const navigation = [
  { name: 'navigation.dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'navigation.profile', href: '/profile', icon: User },
  { name: 'navigation.account', href: '/account', icon: SettingsIcon },
  { name: 'navigation.security', href: '/security', icon: Shield },
  { name: 'navigation.settings', href: '/settings', icon: Cog },
];

export function MainLayout() {
  const { t } = useTranslation();
  const location = useLocation();
  const { isExpanded } = useUIStore();
  const direction = getLocaleDirection(i18n.language as any);
  const isRTL = direction === 'rtl';

  const user = useAuthStore().user;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link to="/" className="font-bold text-xl" aria-label="ROOXEL Home">
            ROOXEL
          </Link>

          <nav className={cn('hidden md:flex items-center gap-6')}>
            {navigation.map((item) => (
              <NavLink
                key={item.name}
                to={item.href}
                className={cn(
                  'flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:text-primary hover:bg-primary/10'
                )}
              >
                <item.icon className="w-4 h-4" />
                <span>{t(item.name)}</span>
              </NavLink>
            ))}
          </nav>

          {/* User menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="User menu"
                className="rounded-full w-8 h-8 flex items-center justify-center"
              >
                <Avatar
                  className="w-8 h-8"
                  fallback={
                    <span className="flex items-center justify-center text-sm font-medium">
                      {user?.displayName?.charAt(0) || user?.username?.charAt(0) || 'U'}
                    </span>
                  }
                >
                  {user?.avatarUrl ? <AvatarImage src={user.avatarUrl} alt="" /> : null}
                </Avatar>
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent className="w-48 p-2">
              <DropdownMenuLabel>{user?.email}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/settings">
                  <span className="flex items-center gap-2">
                    <SettingsIcon className="w-4 h-4" />
                    <span>{t('navigation.settings')}</span>
                  </span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => useAuthStore.getState().clearAuth()}>
                <span className="flex items-center gap-2">
                  <LogOut className="w-4 h-4" />
                  <span>{t('auth.signOut')}</span>
                </span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6">
        <Outlet />
      </main>
    </div>
  );
}