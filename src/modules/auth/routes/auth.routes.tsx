'use client';

import * as React from 'react';
import { SignIn } from '../pages/SignIn';
import { SignUp } from '../pages/SignUp';
import { ForgotPassword } from '../pages/ForgotPassword';
import { ResetPassword } from '../pages/ResetPassword';
import { VerifyEmail } from '../pages/VerifyEmail';
import { MFASetup } from '../pages/MFASetup';
import { RouteConfig } from '@/routes/types';

/**
 * Auth module routes
 * All auth routes are public-only (redirect authenticated users to dashboard)
 */
export const authRoutes: RouteConfig[] = [
  {
    path: '/signin',
    element: <SignIn />,
    id: 'auth.signin',
    label: 'auth.signIn',
    layout: 'public',
    isPublicOnly: true,
    meta: {
      title: 'auth.signIn',
      description: 'auth.signInDescription',
    },
  },
  {
    path: '/signup',
    element: <SignUp />,
    id: 'auth.signup',
    label: 'auth.signUp',
    layout: 'public',
    isPublicOnly: true,
    meta: {
      title: 'auth.signUp',
      description: 'auth.signUpDescription',
    },
  },
  {
    path: '/forgot-password',
    element: <ForgotPassword />,
    id: 'auth.forgot-password',
    label: 'auth.forgotPassword',
    layout: 'public',
    isPublicOnly: true,
    meta: {
      title: 'auth.forgotPassword',
      description: 'auth.forgotPasswordDescription',
    },
  },
  {
    path: '/reset-password',
    element: <ResetPassword />,
    id: 'auth.reset-password',
    label: 'auth.resetPassword',
    layout: 'public',
    isPublicOnly: true,
    meta: {
      title: 'auth.resetPassword',
      description: 'auth.resetPasswordDescription',
    },
  },
  {
    path: '/verify-email',
    element: <VerifyEmail />,
    id: 'auth.verify-email',
    label: 'auth.verifyEmail',
    layout: 'public',
    isPublicOnly: true,
    meta: {
      title: 'auth.verifyEmail',
      description: 'auth.verifyEmailDescription',
    },
  },
  {
    path: '/mfa-setup',
    element: <MFASetup />,
    id: 'auth.mfa-setup',
    label: 'auth.setupMfa',
    layout: 'public',
    isPublicOnly: true,
    meta: {
      title: 'auth.setupMfa',
      description: 'auth.setupMfaDescription',
    },
  },
];

/**
 * Auth route group for navigation (not used in nav, but for organization)
 */
export const authRouteGroup = {
  id: 'auth',
  title: 'auth.title',
  routes: authRoutes,
  order: 0,
};