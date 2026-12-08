'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { queryKeys } from '@/lib/query';
import { isClientActionError } from '@/lib/server-api/action-result';
import { toast } from '@/lib/toast';
import { profileApi } from '../api/profile.api';
import { AVATAR_ACCEPTED_MIME_PREFIX, AVATAR_MAX_BYTES } from '../constants/profile.constants';
import { syncAvatarUrl } from '../lib/profile.utils';

export function useAvatarActions() {
  const queryClient = useQueryClient();
  const t = useTranslations();

  const uploadMutation = useMutation({
    mutationFn: (file: File) => profileApi.uploadAvatar(file),
    onSuccess: (result) => {
      syncAvatarUrl(queryClient, result.avatarUrl);
      void queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });
      toast.success(t('profile.avatarUpdated'));
    },
    onError: (error) => {
      toast.error(t('toast.error'), {
        description: isClientActionError(error) ? error.message : t('profile.uploadFailed'),
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => profileApi.deleteAvatar(),
    onSuccess: () => {
      syncAvatarUrl(queryClient, null);
      void queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });
      toast.success(t('profile.avatarRemoved'));
    },
    onError: (error) => {
      toast.error(t('toast.error'), {
        description: isClientActionError(error) ? error.message : t('profile.uploadFailed'),
      });
    },
  });

  const validateAndUpload = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith(AVATAR_ACCEPTED_MIME_PREFIX)) {
      toast.error(t('toast.error'), { description: t('profile.invalidFileType') });
      return;
    }
    if (file.size > AVATAR_MAX_BYTES) {
      toast.error(t('toast.error'), { description: t('profile.fileTooLarge') });
      return;
    }
    uploadMutation.mutate(file);
  };

  return {
    validateAndUpload,
    removeAvatar: () => deleteMutation.mutate(),
    isUploading: uploadMutation.isPending,
    isRemoving: deleteMutation.isPending,
  };
}
