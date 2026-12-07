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
  Settings,
  Shield,
  Bell,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Globe,
  Moon,
  Sun,
  Activity,
  Sessions,
  DeviceDesktop,
  Layers,
  Key,
  Webhook,
  CreditCard,
  Users,
} from 'lucide-react';

const navigation = [
  { name: 'navigation.dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'navigation.profile', href: '/profile', icon: User },
  { name: 'navigation.account', href: '/account', icon: Settings },
  { name: 'navigation.security', href: '/security', icon: Shield },
  { name: 'navigation.activity', href: '/activity', icon: Activity },
  { name: 'navigation.sessions', href: '/sessions', icon: Sessions },
  { name: 'navigation.devices', href: '/devices', icon: DeviceDesktop },
  { name: 'navigation.applications', href: '/applications', icon: Layers },
  { name: 'navigation.apiKeys', href: '/api-keys', icon: Key },
  { name: 'navigation.webhooks', href: '/webhooks', icon: Webhook },
  { name: 'navigation.billing', href: '/billing', icon: CreditCard },
  { name: 'navigation.team', href: '/team', icon: Users },
  { name: 'navigation.settings', href: '/settings', icon: Settings },
];

export function MainLayout() {
  const { t } = useTranslation();
  const location = useLocation();
  const { sidebarOpen, sidebarCollapsed, toggleSidebar, setSidebarOpen, theme, setTheme, locale, setLocale } = useUIStore();
  const { user, signOut } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [userMenuOpen, setUserMenuOpen] = React.useState(false);

  const handleSignOut = () => {
    signOut();
    // API call to sign out
    fetch('/api/auth/signout', { method: 'POST' }).catch(console.error);
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Mobile sidebar backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed lg:static z-50 flex h-full w-64 flex-col border-r bg-card transition-all duration-300',
          sidebarCollapsed && 'w-16',
          !sidebarOpen && 'lg:static hidden',
          mobileMenuOpen && 'lg:static block'
        )}
        aria-label="Main navigation"
      >
        {/* Logo */}
        <div className={cn('flex h-16 items-center justify-between px-4 border-b', sidebarCollapsed && 'justify-center')}>
          <span className={cn('font-bold text-xl', sidebarCollapsed && 'hidden')}>
            ROOXEL
          </span>
          <span className={cn('font-bold text-xl', !sidebarCollapsed && 'hidden')}>
            R
          </span>
          <button
            className={cn('lg:hidden p-2 rounded-md hover:bg-accent', sidebarCollapsed && 'hidden')}
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-1" aria-label="Main navigation">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href || 
              (item.href !== '/dashboard' && location.pathname.startsWith(item.href));
            return (
              <NavLink
                key={item.name}
                to={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  'hover:bg-accent hover:text-accent-foreground',
                  isActive ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground',
                  sidebarCollapsed && 'justify-center px-2'
                )}
                title={sidebarCollapsed ? t(item.name) : undefined}
                aria-current={isActive ? 'page' : undefined}
              >
                <item.icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                {!sidebarCollapsed && <span>{t(item.name)}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t p-4">
          <div className={cn('space-y-2', sidebarCollapsed && 'hidden')}>
            <div className="flex items-center gap-3">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user?.avatarUrl || undefined} alt={user?.displayName || user?.email || ''} />
                <AvatarFallback>{user?.displayName?.[0] || user?.email?.[0] || 'U'}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user?.displayName || user?.username || user?.email}</p>
                <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
              </div>
            </div>
            <Separator />
            <DropdownMenu open={userMenuOpen} onOpenChange={setUserMenuOpen}>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="w-full justify-start gap-2" aria-label="User menu">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.avatarUrl || undefined} alt="" />
                    <AvatarFallback>{user?.displayName?.[0] || user?.email?.[0] || 'U'}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-medium truncate">{user?.displayName || user?.username || user?.email}</p>
                    <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                  </div>
                  <ChevronDown className="h-4 w-4 opacity-50" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium">{user?.displayName || user?.username || user?.email}</p>
                    <p className="text-xs text-muted-foreground">{user?.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <NavLink to="/profile" onClick={() => setUserMenuOpen(false)}>
                    <User className="mr-2 h-4 w-4" /> {t('navigation.profile')}
                  </NavLink>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <NavLink to="/account" onClick={() => setUserMenuOpen(false)}>
                    <Settings className="mr-2 h-4 w-4" /> {t('navigation.account')}
                  </NavLink>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <NavLink to="/security" onClick={() => setUserMenuOpen(false)}>
                    <Shield className="mr-2 h-4 w-4" /> {t('navigation.security')}
                  </NavLink>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut} className="text-destructive focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" /> {t('auth.signOut')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {sidebarCollapsed && (
            <div className="flex flex-col items-center space-y-2">
              <DropdownMenu open={userMenuOpen} onOpenChange={setUserMenuOpen}>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-10 w-10" aria-label="User menu">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user?.avatarUrl || undefined} alt="" />
                      <AvatarFallback>{user?.displayName?.[0] || user?.email?.[0] || 'U'}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium">{user?.displayName || user?.username || user?.email}</p>
                      <p className="text-xs text-muted-foreground">{user?.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <NavLink to="/profile" onClick={() => setUserMenuOpen(false)}>
                      <User className="mr-2 h-4 w-4" /> {t('navigation.profile')}
                    </NavLink>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <NavLink to="/account" onClick={() => setUserMenuOpen(false)}>
                      <Settings className="mr-2 h-4 w-4" /> {t('navigation.account')}
                    </NavLink>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <NavLink to="/security" onClick={() => setUserMenuOpen(false)}>
                      <Shield className="mr-2 h-4 w-4" /> {t('navigation.security')}
                    </NavLink>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="text-destructive focus:text-destructive">
                    <LogOut className="mr-2 h-4 w-4" /> {t('auth.signOut')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </div>
      </aside>

      {/* Main content */}
      <div className={cn('flex-1 flex flex-col min-w-0', sidebarOpen && 'lg:ml-64')}>
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
          <button
            className="lg:hidden p-2 rounded-md hover:bg-accent"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          
          <button
            className={cn('hidden lg:flex p-2 rounded-md hover:bg-accent', sidebarCollapsed && 'block')}
            onClick={toggleSidebar}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? (
              <span className="text-lg">›</span>
            ) : (
              <span className="text-lg">‹</span>
            )}
          </button>

          <div className="flex-1" />

          {/* Theme toggle */}
          <Button variant="ghost" size="icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Toggle theme">
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>

          {/* Locale selector */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="gap-1" aria-label="Select language">
                <Globe className="h-5 w-5" />
                <span className="hidden sm:inline">{locale.toUpperCase()}</span>
                <ChevronDown className="h-4 w-4 opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {['en', 'fa', 'de', 'fr', 'es', 'ar', 'ru', 'zh', 'ja', 'ko', 'hi', 'tr', 'az', 'ku', 'pt'].map((lang) => (
                <DropdownMenuItem
                  key={lang}
                  onClick={() => setLocale(lang)}
                  className={locale === lang ? 'bg-primary text-primary-foreground' : ''}
                >
                  {lang.toUpperCase()}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Notifications */}
          <Button variant="ghost" size="icon" aria-label="Notifications">
            <Bell className="h-5 w-5" />
          </Button>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}