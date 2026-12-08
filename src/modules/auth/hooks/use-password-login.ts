'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { queryKeys } from '@/lib/query';
import { useAuthStore } from '@/store';
import { authApi } from '../api/auth.api';
import { useAuthFlowStore } from '../store/auth-flow.store';
import type { SignInFormData } from '../types/auth.types';

export function usePasswordLogin() {
  const queryClient = useQueryClient();
  const { update } = useSession();

  return useMutation({
    mutationFn: (data: SignInFormData) => authApi.signIn(data),
    onSuccess: async (result) => {
      useAuthStore.getState().setUser(result.user);
      queryClient.setQueryData(queryKeys.auth.me(), result.user);
      useAuthFlowStore.getState().resetAllFlows();
      await update();
    },
  });
}
