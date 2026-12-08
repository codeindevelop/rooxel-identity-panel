'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import {
  LOCALE_COOKIE_NAME,
  LOCALE_STORAGE_KEY,
  isSupportedLocale,
} from '@/i18n';
import { usePathname, useRouter } from '@/i18n/navigation';
import { queryKeys } from '@/lib/query';
import { isClientActionError } from '@/lib/server-api/action-result';
import { toast } from '@/lib/toast';
import { resolveCanonicalPathname } from '@/routes/classification';
import { profileApi } from '../api/profile.api';
import { syncProfileUser } from '../lib/profile.utils';
import type { UpdateProfilePayload } from '../types/profile.types';

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const t = useTranslations();
  const activeLocale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => profileApi.updateProfile(payload),
    onSuccess: (updatedUser, variables) => {
      syncProfileUser(queryClient, updatedUser);
      void queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });

      const nextLocale = variables.locale ?? updatedUser.locale;
      if (nextLocale && isSupportedLocale(nextLocale) && nextLocale !== activeLocale) {
        try {
          window.localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale);
          document.cookie = `${LOCALE_COOKIE_NAME}=${nextLocale}; path=/; max-age=31536000; SameSite=Lax`;
        } catch {
          // Ignore storage access errors
        }
        const canonical = resolveCanonicalPathname(pathname) ?? '/profile';
        router.replace(canonical, { locale: nextLocale });
      }

      toast.success(t('profile.changesSaved'), {
        description: t('profile.profileUpdated'),
      });
    },
    onError: (error) => {
      toast.error(t('toast.error'), {
        description: isClientActionError(error) ? error.message : t('profile.saveFailed'),
      });
    },
  });
}

export function useResendVerificationEmail() {
  const t = useTranslations();

  return useMutation({
    mutationFn: () => profileApi.resendVerificationEmail(),
    onSuccess: () => {
      toast.success(t('auth.verificationEmailSent'));
    },
    onError: (error) => {
      toast.error(t('toast.error'), {
        description: isClientActionError(error) ? error.message : t('errors.unknownError'),
      });
    },
  });
}
