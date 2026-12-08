'use client';

import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { isClientActionError } from '@/lib/server-api/action-result';
import { toast } from '@/lib/toast';
import { accountApi } from '../api/account.api';

export function useAccountVerificationEmail() {
  const t = useTranslations();

  return useMutation({
    mutationFn: () => accountApi.resendVerificationEmail(),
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
