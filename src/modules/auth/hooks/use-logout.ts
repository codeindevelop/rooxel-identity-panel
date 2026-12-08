'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { signOut } from 'next-auth/react';
import { useLocale } from 'next-intl';
import { DEFAULT_LOCALE, isSupportedLocale } from '@/i18n';
import { useRouter } from '@/i18n/navigation';
import { getLocalizedHref } from '@/routes/classification';
import { useAuthStore } from '@/store';
import { authApi } from '../api/auth.api';
import { useAuthFlowStore } from '../store/auth-flow.store';

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const rawLocale = useLocale();
  const locale = isSupportedLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;

  return useMutation({
    mutationFn: async () => {
      try {
        await authApi.signOut();
      } finally {
        await signOut({
          redirect: false,
          callbackUrl: getLocalizedHref('/signin', locale),
        });
        useAuthStore.getState().clearSession();
        useAuthFlowStore.getState().resetAllFlows();
        queryClient.clear();
      }
    },
    onSettled: () => {
      router.replace('/signin');
    },
  });
}
