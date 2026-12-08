'use client';

import * as React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { Providers } from '@/app/providers';
import { useAuthStore } from '@/store';
import { api } from '@/lib/api';
import { MainLayout } from '@/layouts/main/MainLayout';
import { AuthLayout } from '@/layouts/auth/AuthLayout';
import { PublicLayout } from '@/layouts/public/PublicLayout';
import { SignIn } from '@/modules/auth/pages/SignIn';
import { SignUp } from '@/modules/auth/pages/SignUp';
import { ForgotPassword } from '@/modules/auth/pages/ForgotPassword';
import { ResetPassword } from '@/modules/auth/pages/ResetPassword';
import { VerifyEmail } from '@/modules/auth/pages/VerifyEmail';
import { MFASetup } from '@/modules/auth/pages/MFASetup';
import { Dashboard } from '@/modules/dashboard/Dashboard';
import { Profile } from '@/modules/profile/Profile';
import { AccountSettings } from '@/modules/account/AccountSettings';
import { SecuritySettings } from '@/modules/security/SecuritySettings';
import { Settings } from '@/modules/settings/Settings';
import { Error404 } from '@/core/pages/Error404';
import { Error500 } from '@/core/pages/Error500';
import { useEffect } from 'react';
import { SolarProvider } from '@/core/icons/SolarProvider';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, accessToken } = useAuthStore();

  useEffect(() => {
    if (accessToken) {
      api.get('/auth/me').catch(() => {
        useAuthStore.getState().clearAuth();
      });
    }
  }, [accessToken]);

  if (!isAuthenticated) {
    return <Navigate to="/signin" replace />;
  }

  return <>{children}</>;
}

function PublicOnlyRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

export function App() {
  return (
    <SolarProvider>
      <BrowserRouter>
        <Providers>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            {/* Public routes - accessible to unauthenticated users */}
            <Route element={<PublicLayout />}>
              <Route path="/signin" element={<PublicOnlyRoute><SignIn /></PublicOnlyRoute>} />
              <Route path="/signup" element={<PublicOnlyRoute><SignUp /></PublicOnlyRoute>} />
              <Route path="/forgot-password" element={<PublicOnlyRoute><ForgotPassword /></PublicOnlyRoute>} />
              <Route path="/reset-password" element={<PublicOnlyRoute><ResetPassword /></PublicOnlyRoute>} />
              <Route path="/verify-email" element={<PublicOnlyRoute><VerifyEmail /></PublicOnlyRoute>} />
              <Route path="/mfa-setup" element={<PublicOnlyRoute><MFASetup /></PublicOnlyRoute>} />
            </Route>

            {/* Authenticated routes - require login */}
            <Route element={<AuthLayout />}>
              <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/account" element={<AccountSettings />} />
                <Route path="/security" element={<SecuritySettings />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/activity" element={<div>Activity Page</div>} />
                <Route path="/sessions" element={<div>Sessions Page</div>} />
                <Route path="/devices" element={<div>Devices Page</div>} />
                <Route path="/applications" element={<div>Applications Page</div>} />
                <Route path="/api-keys" element={<div>API Keys Page</div>} />
                <Route path="/webhooks" element={<div>Webhooks Page</div>} />
                <Route path="/billing" element={<div>Billing Page</div>} />
                <Route path="/team" element={<div>Team Page</div>} />
              </Route>
            </Route>

            {/* Error pages */}
            <Route path="/404" element={<Error404 />} />
            <Route path="/500" element={<Error500 />} />
            <Route path="*" element={<Navigate to="/404" replace />} />
          </Routes>
        </Providers>
      </BrowserRouter>
    </SolarProvider>
  );
}