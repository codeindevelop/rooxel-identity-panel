import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/i18n';
import { TooltipProvider } from '@/core/ui/tooltip';
import { MainLayout } from '@/layouts/main/MainLayout';
import { ErrorPage, type SupportedHttpErrorCode } from '@/core/pages/ErrorPage';
import { registerAllRoutes } from '@/routes';
import { ProtectedRoute, PublicOnlyRoute } from '@/routes/guards';
import { authApi } from '@/modules/auth/api/auth.api';
import { useAuthStore, type CurrentUser } from '@/store';

const navState = {
  pathname: '/dashboard',
  listeners: new Set<() => void>(),
};

function setPath(nextPath: string) {
  navState.pathname = nextPath.split('?')[0] || '/';
  navState.listeners.forEach((listener) => listener());
}

const mockRouter = {
  push: vi.fn((url: string) => setPath(url)),
  replace: vi.fn((url: string) => setPath(url)),
  back: vi.fn(),
  forward: vi.fn(),
  refresh: vi.fn(),
  prefetch: vi.fn(),
};

vi.mock('next/navigation', () => ({
  useRouter: () => mockRouter,
  usePathname: () => {
    const [pathname, setPathname] = React.useState(navState.pathname);
    React.useEffect(() => {
      const sync = () => setPathname(navState.pathname);
      navState.listeners.add(sync);
      return () => {
        navState.listeners.delete(sync);
      };
    }, []);
    return pathname;
  },
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('next/link', () => ({
  default: ({
    href,
    onClick,
    children,
    ...rest
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a
      href={href}
      onClick={(e) => {
        e.preventDefault();
        onClick?.(e);
        mockRouter.push(href);
      }}
      {...rest}
    >
      {children}
    </a>
  ),
}));

const mockUser: CurrentUser = {
  id: 'usr-nav-1',
  email: 'nav@rooxel.io',
  username: 'nav_user',
  displayName: 'Nav User',
  phoneNumber: null,
  locale: 'en',
  timezone: 'UTC',
  status: 'active',
  emailVerified: true,
  phoneVerified: false,
  mfaEnabled: false,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  lastLoginAt: null,
  avatarUrl: null,
  bio: null,
  website: null,
  company: null,
  jobTitle: null,
  givenName: 'Nav',
  familyName: 'User',
  middleName: null,
  preferredName: null,
  accountType: 'personal',
  location: null,
  dateOfBirth: null,
  gender: null,
  pronouns: null,
  twitter: null,
  linkedin: null,
  github: null,
};

function renderWithNextProviders(ui: React.ReactElement, initialPath = '/dashboard') {
  setPath(initialPath);
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <TooltipProvider>{ui}</TooltipProvider>
      </I18nextProvider>
    </QueryClientProvider>
  );
}

describe('routing guards, error pages, and two-layer sidebar', () => {
  beforeEach(async () => {
    registerAllRoutes();
    await i18n.changeLanguage('en');
    useAuthStore.getState().clearSession();
    mockRouter.push.mockClear();
    mockRouter.replace.mockClear();
    vi.restoreAllMocks();
  });

  it('shows a non-flashing loading spinner while resolving session and allows access once resolved', async () => {
    let resolveSession: (value: CurrentUser) => void;
    vi.spyOn(authApi, 'getMe').mockImplementation(
      () =>
        new Promise<CurrentUser>((resolve) => {
          resolveSession = resolve;
        })
    );
    useAuthStore.setState({
      accessToken: 'acc-pending',
      refreshToken: 'ref-pending',
      isAuthenticated: true,
      user: null,
    });

    renderWithNextProviders(
      <ProtectedRoute>
        <div>Private Dashboard Content</div>
      </ProtectedRoute>,
      '/dashboard'
    );

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.queryByText('Private Dashboard Content')).not.toBeInTheDocument();

    resolveSession!(mockUser);
    expect(await screen.findByText('Private Dashboard Content')).toBeInTheDocument();
  });

  it('redirects unauthenticated guests to /signin?callbackUrl= and authenticated users away from guest-only routes', async () => {
    const unauthRender = renderWithNextProviders(
      <ProtectedRoute>
        <div>Protected Profile</div>
      </ProtectedRoute>,
      '/profile'
    );
    await waitFor(() => {
      expect(mockRouter.replace).toHaveBeenCalledWith('/signin?callbackUrl=%2Fprofile');
    });
    expect(screen.queryByText('Protected Profile')).not.toBeInTheDocument();
    unauthRender.unmount();

    useAuthStore
      .getState()
      .setSession({ accessToken: 'acc-1', refreshToken: 'ref-1' }, mockUser);

    renderWithNextProviders(
      <PublicOnlyRoute>
        <div>Guest Only Sign In</div>
      </PublicOnlyRoute>,
      '/signin'
    );
    await waitFor(() => {
      expect(mockRouter.replace).toHaveBeenCalledWith('/dashboard');
    });
    expect(screen.queryByText('Guest Only Sign In')).not.toBeInTheDocument();
  });

  it('renders localized HTTP error pages for 400, 401, 403, 404, 408, 429, 500, 502, and 503', () => {
    const codes: SupportedHttpErrorCode[] = [400, 401, 403, 404, 408, 429, 500, 502, 503];

    for (const code of codes) {
      const { unmount } = renderWithNextProviders(<ErrorPage statusCode={code} />, `/${code}`);
      expect(screen.getByText(String(code))).toBeInTheDocument();
      expect(
        screen.getByRole('heading', { name: i18n.t(`errors.http.${code}.title`) })
      ).toBeInTheDocument();
      unmount();
    }
  });

  it('navigates between primary rail groups and contextual secondary sidebar routes', async () => {
    const user = userEvent.setup();
    useAuthStore
      .getState()
      .setSession({ accessToken: 'acc-1', refreshToken: 'ref-1' }, mockUser);

    renderWithNextProviders(
      <MainLayout>
        <div data-testid="layout-slot">Panel Slot</div>
      </MainLayout>,
      '/dashboard'
    );

    expect(screen.getByTestId('layout-slot')).toBeInTheDocument();

    const securityGroupBtn = screen.getByRole('button', { name: 'Security' });
    await user.click(securityGroupBtn);

    await waitFor(() => {
      expect(mockRouter.push).toHaveBeenCalledWith('/security');
    });
    expect(screen.getByRole('link', { name: /sessions/i })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /sessions/i }));
    await waitFor(() => {
      expect(mockRouter.push).toHaveBeenCalledWith('/sessions');
    });
  });
});
