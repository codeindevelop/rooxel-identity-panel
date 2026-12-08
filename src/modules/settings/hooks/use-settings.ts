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
import { useAuthStore, useUIStore } from '@/store';
import { settingsApi } from '../api/settings.api';
import type { AppearanceFormData, LocalizationFormData } from '../types/settings.types';

export function useAppearanceSettings() {
  const t = useTranslations();
  const theme = useUIStore((state) => state.theme);
  const accentPreset = useUIStore((state) => state.accentPreset);
  const reducedMotion = useUIStore((state) => state.reducedMotion);
  const setTheme = useUIStore((state) => state.setTheme);
  const setAccentPreset = useUIStore((state) => state.setAccentPreset);
  const setReducedMotion = useUIStore((state) => state.setReducedMotion);

  const saveAppearance = (data: AppearanceFormData) => {
    setTheme(data.theme);
    setAccentPreset(data.accentPreset);
    setReducedMotion(data.reducedMotion);
    toast.success(t('settings.preferencesSaved'));
  };

  return {
    theme,
    accentPreset,
    reducedMotion,
    saveAppearance,
  };
}

export function useUpdateLocalization() {
  const queryClient = useQueryClient();
  const t = useTranslations();
  const activeLocale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  return useMutation({
    mutationFn: (data: LocalizationFormData) =>
      settingsApi.updateLocalization({
        locale: data.language,
        timezone: data.timezone,
      }),
    onSuccess: (updatedUser, variables) => {
      useAuthStore.getState().setUser(updatedUser);
      queryClient.setQueryData(queryKeys.auth.me(), updatedUser);
      void queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });

      if (isSupportedLocale(variables.language) && variables.language !== activeLocale) {
        try {
          window.localStorage.setItem(LOCALE_STORAGE_KEY, variables.language);
          document.cookie = `${LOCALE_COOKIE_NAME}=${variables.language}; path=/; max-age=31536000; SameSite=Lax`;
        } catch {
          // Ignore storage access errors
        }
        const canonical = resolveCanonicalPathname(pathname) ?? '/settings';
        router.replace(canonical, { locale: variables.language });
      }

      toast.success(t('settings.preferencesSaved'));
    },
    onError: (error) => {
      toast.error(t('toast.error'), {
        description: isClientActionError(error) ? error.message : t('settings.saveFailed'),
      });
    },
  });
}
