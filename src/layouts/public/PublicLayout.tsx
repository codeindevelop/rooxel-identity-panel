'use client';

import * as React from 'react';
import { Outlet, Link, useLocation } from 'react-router';
import { cn } from '@/core/utils/cn';
import { Button } from '@/core/ui/button';
import { useTranslation } from 'react-i18next';
import { Globe, Menu, X } from 'lucide-react';
import i18n from '@/i18n';
import { supportedLocales } from '@/i18n';

export function PublicLayout() {
  const { t } = useTranslation();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link to="/" className="font-bold text-xl" aria-label="ROOXEL Home">
            ROOXEL
          </Link>

          <nav className={cn('hidden md:flex items-center gap-6', mobileMenuOpen && 'md:hidden')}>
            <Link to="/signin" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              {t('auth.signIn')}
            </Link>
            <Button asChild variant="default" size="sm">
              <Link to="/signup">{t('auth.signUp')}</Link>
            </Button>
          </nav>

          <div className="flex items-center gap-4">
            {/* Locale selector */}
            <select
              value={i18n.language}
              onChange={(e) => i18n.changeLanguage(e.target.value)}
              className="hidden sm:block bg-transparent border-0 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-ring"
              aria-label="Select language"
            >
              {supportedLocales.map((locale) => (
                <option key={locale.code} value={locale.code}>
                  {locale.nativeName}
                </option>
              ))}
            </select>

            <Button variant="ghost" size="sm" asChild className="hidden md:inline-flex">
              <Link to="/signin">{t('auth.signIn')}</Link>
            </Button>
            <Button variant="default" size="sm" asChild className="hidden md:inline-flex">
              <Link to="/signup">{t('auth.signUp')}</Link>
            </Button>

            <button
              className="md:hidden p-2 rounded-md hover:bg-accent"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t px-4 py-4 space-y-4">
            <select
              value={i18n.language}
              onChange={(e) => i18n.changeLanguage(e.target.value)}
              className="w-full bg-background border border-input rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              aria-label="Select language"
            >
              {supportedLocales.map((locale) => (
                <option key={locale.code} value={locale.code}>
                  {locale.nativeName}
                </option>
              ))}
            </select>
            <div className="flex flex-col gap-2">
              <Button variant="outline" asChild className="w-full">
                <Link to="/signin" onClick={() => setMobileMenuOpen(false)}>{t('auth.signIn')}</Link>
              </Button>
              <Button variant="default" asChild className="w-full">
                <Link to="/signup" onClick={() => setMobileMenuOpen(false)}>{t('auth.signUp')}</Link>
              </Button>
            </div>
          </div>
        )}
      </header>

      {/* Main content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t bg-background/50">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-semibold mb-4">ROOXEL</h3>
              <p className="text-sm text-muted-foreground">Building the future of identity management.</p>
            </div>
            <nav>
              <h4 className="font-medium mb-3">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/features" className="hover:text-foreground transition-colors">Features</Link></li>
                <li><Link to="/pricing" className="hover:text-foreground transition-colors">Pricing</Link></li>
                <li><Link to="/docs" className="hover:text-foreground transition-colors">Documentation</Link></li>
                <li><Link to="/changelog" className="hover:text-foreground transition-colors">Changelog</Link></li>
              </ul>
            </nav>
            <nav>
              <h4 className="font-medium mb-3">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/about" className="hover:text-foreground transition-colors">About</Link></li>
                <li><Link to="/blog" className="hover:text-foreground transition-colors">Blog</Link></li>
                <li><Link to="/careers" className="hover:text-foreground transition-colors">Careers</Link></li>
                <li><Link to="/contact" className="hover:text-foreground transition-colors">Contact</Link></li>
              </ul>
            </nav>
            <nav>
              <h4 className="font-medium mb-3">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-foreground transition-colors">Terms of Service</Link></li>
                <li><Link to="/cookies" className="hover:text-foreground transition-colors">Cookie Policy</Link></li>
                <li><Link to="/security" className="hover:text-foreground transition-colors">Security</Link></li>
              </ul>
            </nav>
          </div>
          <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} ROOXEL. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}