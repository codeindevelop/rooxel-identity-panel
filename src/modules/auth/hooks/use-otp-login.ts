'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { queryKeys } from '@/lib/query';
import { useAuthStore } from '@/store';
import { authApi } from '../api/auth.api';
import { AUTH_POLICY } from '../constants/auth.constants';
import { useAuthFlowStore } from '../store/auth-flow.store';
import type { OtpLoginRequestFormData, OtpLoginVerifyFormData } from '../types/auth.types';

export function useOtpLogin() {
  const queryClient = useQueryClient();
  const { update } = useSession();
  const setOtpChallengeIdentifier = useAuthFlowStore((s) => s.setOtpChallengeIdentifier);
  const startOtpCooldown = useAuthFlowStore((s) => s.startOtpCooldown);

  const requestMutation = useMutation({
    mutationFn: (data: OtpLoginRequestFormData) => authApi.requestOtpLogin(data),
    onSuccess: (_result, variables) => {
      setOtpChallengeIdentifier(variables.identifier.trim());
      startOtpCooldown(AUTH_POLICY.otpResendCooldownSeconds);
    },
  });

  const verifyMutation = useMutation({
    mutationFn: (data: OtpLoginVerifyFormData) => authApi.verifyOtpLogin(data),
    onSuccess: async (result) => {
      useAuthStore.getState().setUser(result.user);
      queryClient.setQueryData(queryKeys.auth.me(), result.user);
      useAuthFlowStore.getState().resetAllFlows();
      await update();
    },
  });

  return {
    requestOtp: requestMutation,
    verifyOtp: verifyMutation,
  };
}
