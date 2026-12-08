'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useLocale } from 'next-intl';
import { queryKeys } from '@/lib/query';
import { useAuthStore } from '@/store';
import { authApi } from '../api/auth.api';
import { OAUTH_STATE_STORAGE_KEY } from '../constants/auth.constants';
import { useAuthFlowStore } from '../store/auth-flow.store';
import type { OAuthProvider } from '../types/auth.types';

interface StoredOAuthState {
  state?: string;
  provider: OAuthProvider;
  callbackUrl: string;
}

export function readAndClearStoredOAuthState(): StoredOAuthState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(OAUTH_STATE_STORAGE_KEY);
    if (!raw) return null;
    window.sessionStorage.removeItem(OAUTH_STATE_STORAGE_KEY);
    return JSON.parse(raw) as StoredOAuthState;
  } catch {
    return null;
  }
}

export function useOAuth() {
  const queryClient = useQueryClient();
  const { update } = useSession();
  const locale = useLocale();

  const beginOAuth = (provider: OAuthProvider, callbackUrl: string) => {
    try {
      window.sessionStorage.setItem(
        OAUTH_STATE_STORAGE_KEY,
        JSON.stringify({ provider, callbackUrl })
      );
    } catch {
      // Ignore storage access errors
    }
    const authorizeUrl = authApi.createOAuthAuthorizeUrl(provider, callbackUrl, locale);
    window.location.assign(authorizeUrl);
  };

  const completeOAuthMutation = useMutation({
    mutationFn: (params: {
      provider?: OAuthProvider | null;
      code: string;
      state?: string | null;
    }) => authApi.exchangeOAuthCode(params),
    onSuccess: async (result) => {
      useAuthStore.getState().setUser(result.user);
      queryClient.setQueryData(queryKeys.auth.me(), result.user);
      useAuthFlowStore.getState().resetAllFlows();
      await update();
    },
  });

  return {
    beginOAuth,
    completeOAuthMutation,
  };
}
