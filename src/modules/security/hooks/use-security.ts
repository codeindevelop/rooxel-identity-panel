'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { queryKeys } from '@/lib/query';
import { isClientActionError } from '@/lib/server-api/action-result';
import { toast } from '@/lib/toast';
import { useAuthStore } from '@/store';
import { securityApi } from '../api/security.api';

export function useSecurityDevices() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return useQuery({
    queryKey: queryKeys.security.devices(),
    queryFn: () => securityApi.getDevices(),
    enabled: isAuthenticated,
    retry: false,
  });
}

export function useSecurityPasskeys() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return useQuery({
    queryKey: queryKeys.security.passkeys(),
    queryFn: () => securityApi.getPasskeys(),
    enabled: isAuthenticated,
    retry: false,
  });
}

export function useSecurityEvents(page = 1, limit = 15) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return useQuery({
    queryKey: queryKeys.security.events({ page, limit }),
    queryFn: () => securityApi.getSecurityEvents({ page, limit }),
    enabled: isAuthenticated,
    retry: false,
  });
}

export function useChangePassword() {
  const t = useTranslations();

  return useMutation({
    mutationFn: ({
      currentPassword,
      newPassword,
    }: {
      currentPassword: string;
      newPassword: string;
    }) => securityApi.changePassword(currentPassword, newPassword),
    onSuccess: () => {
      toast.success(t('security.passwordChanged'));
    },
    onError: (error) => {
      toast.error(t('toast.error'), {
        description: isClientActionError(error)
          ? error.message
          : t('security.passwordChangeFailed'),
      });
    },
  });
}

export function useMfaActions() {
  const queryClient = useQueryClient();
  const t = useTranslations();
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

  const setupMutation = useMutation({
    mutationFn: () => securityApi.setupMfa(),
    onError: (error) => {
      toast.error(t('toast.error'), {
        description: isClientActionError(error)
          ? error.message
          : t('security.mfaSetupFailed'),
      });
    },
  });

  const verifyMutation = useMutation({
    mutationFn: (code: string) => securityApi.verifyMfa(code),
    onSuccess: () => {
      if (user) {
        setUser({ ...user, mfaEnabled: true });
      }
      void queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });
      toast.success(t('security.mfaEnabled'));
    },
    onError: (error) => {
      toast.error(t('toast.error'), {
        description: isClientActionError(error)
          ? error.message
          : t('security.invalidMfaCode'),
      });
    },
  });

  const disableMutation = useMutation({
    mutationFn: () => securityApi.disableMfa(''),
    onSuccess: () => {
      if (user) {
        setUser({ ...user, mfaEnabled: false });
      }
      void queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });
      toast.success(t('security.mfaDisabled'));
    },
    onError: (error) => {
      toast.error(t('toast.error'), {
        description: isClientActionError(error)
          ? error.message
          : t('security.mfaDisableFailed'),
      });
    },
  });

  return { setupMutation, verifyMutation, disableMutation };
}

export function useRemoveDevice() {
  const queryClient = useQueryClient();
  const t = useTranslations();

  return useMutation({
    mutationFn: (deviceId: string) => securityApi.removeDevice(deviceId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.security.devices() });
      toast.success(t('security.deviceRemoved'));
    },
    onError: (error) => {
      toast.error(t('toast.error'), {
        description: isClientActionError(error)
          ? error.message
          : t('security.removeDeviceFailed'),
      });
    },
  });
}

export function useRegisterPasskey() {
  const queryClient = useQueryClient();
  const t = useTranslations();

  return useMutation({
    mutationFn: () => securityApi.registerPasskey(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.security.passkeys() });
      toast.success(t('security.passkeyAdded'));
    },
    onError: (error) => {
      toast.error(t('toast.error'), {
        description: isClientActionError(error)
          ? error.message
          : t('security.passkeyUnavailable'),
      });
    },
  });
}
