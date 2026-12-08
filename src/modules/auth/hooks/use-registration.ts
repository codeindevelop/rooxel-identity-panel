'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { queryKeys } from '@/lib/query';
import { useAuthStore } from '@/store';
import { authApi } from '../api/auth.api';
import { AUTH_POLICY } from '../constants/auth.constants';
import { useAuthFlowStore } from '../store/auth-flow.store';
import type { SignUpPayload, VerifyEmailFormData } from '../types/auth.types';

export function useRegistration() {
  const queryClient = useQueryClient();
  const { update } = useSession();
  const setSignUpStep = useAuthFlowStore((s) => s.setSignUpStep);
  const setPendingVerificationTarget = useAuthFlowStore((s) => s.setPendingVerificationTarget);
  const startOtpCooldown = useAuthFlowStore((s) => s.startOtpCooldown);

  const registerMutation = useMutation({
    mutationFn: async (payload: SignUpPayload) => {
      const response = await authApi.signUp(payload);
      return { response, payload };
    },
    onSuccess: async ({ response, payload }) => {
      if (!response.requiresVerification && response.authenticated) {
        useAuthStore.getState().setUser(response.user);
        queryClient.setQueryData(queryKeys.auth.me(), response.user);
        useAuthFlowStore.getState().resetAllFlows();
        await update();
        return;
      }
      if (response.requiresVerification) {
        setPendingVerificationTarget(payload.email ?? payload.phoneNumber ?? payload.username);
        startOtpCooldown(AUTH_POLICY.otpResendCooldownSeconds);
        setSignUpStep(3);
      }
    },
  });

  const verifyOtpMutation = useMutation({
    mutationFn: (data: VerifyEmailFormData) => authApi.verifyEmail(data),
  });

  const resendOtpMutation = useMutation({
    mutationFn: (identifier?: string) => authApi.resendVerificationEmail(identifier),
    onSuccess: () => {
      startOtpCooldown(AUTH_POLICY.otpResendCooldownSeconds);
    },
  });

  return {
    registerMutation,
    verifyOtpMutation,
    resendOtpMutation,
  };
}
