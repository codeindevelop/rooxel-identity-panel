import { unwrapActionResult } from '@/lib/server-api/action-result';
import type { CurrentUser } from '@/store';
import {
  deleteAvatarAction,
  getProfileAction,
  resendVerificationEmailAction,
  updateProfileAction,
  uploadAvatarAction,
} from '../actions/profile.actions';
import { normalizeProfileUser } from '../lib/profile.utils';
import type { AvatarUploadResult, UpdateProfilePayload } from '../types/profile.types';

export const profileApi = {
  async getProfile(): Promise<CurrentUser> {
    const user = unwrapActionResult(await getProfileAction());
    return normalizeProfileUser(user);
  },

  async updateProfile(payload: UpdateProfilePayload): Promise<CurrentUser> {
    const updated = unwrapActionResult(await updateProfileAction(payload));
    return normalizeProfileUser(updated);
  },

  async uploadAvatar(file: File): Promise<AvatarUploadResult> {
    const formData = new FormData();
    formData.append('avatar', file);
    return unwrapActionResult(await uploadAvatarAction(formData));
  },

  async deleteAvatar(): Promise<void> {
    return unwrapActionResult(await deleteAvatarAction());
  },

  async resendVerificationEmail(): Promise<void> {
    return unwrapActionResult(await resendVerificationEmailAction());
  },
};
