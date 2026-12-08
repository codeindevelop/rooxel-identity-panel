'use server';

import {
  authenticatedServerRequest,
  serializeServerError,
} from '@/lib/server-api';
import type { ActionResult } from '@/lib/server-api/action-result';
import type { CurrentUser } from '@/store';
import { PROFILE_ENDPOINTS } from '../constants/profile.constants';
import type { AvatarUploadResult, UpdateProfilePayload } from '../types/profile.types';

function normalizeUser(raw: CurrentUser): CurrentUser {
  const firstName = raw.firstName ?? raw.givenName ?? null;
  const lastName = raw.lastName ?? raw.familyName ?? null;
  return {
    ...raw,
    firstName,
    lastName,
    givenName: firstName,
    familyName: lastName,
  };
}

export async function getProfileAction(): Promise<ActionResult<CurrentUser>> {
  try {
    const user = await authenticatedServerRequest<CurrentUser>({
      path: PROFILE_ENDPOINTS.me,
    });
    return { ok: true, data: normalizeUser(user) };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}

export async function updateProfileAction(
  payload: UpdateProfilePayload
): Promise<ActionResult<CurrentUser>> {
  try {
    const updated = await authenticatedServerRequest<CurrentUser>({
      path: PROFILE_ENDPOINTS.me,
      method: 'PATCH',
      body: payload,
    });
    return { ok: true, data: normalizeUser(updated) };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}

export async function uploadAvatarAction(
  formData: FormData
): Promise<ActionResult<AvatarUploadResult>> {
  try {
    const result = await authenticatedServerRequest<AvatarUploadResult>({
      path: PROFILE_ENDPOINTS.avatar,
      method: 'POST',
      body: formData,
    });
    return { ok: true, data: result };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}

export async function deleteAvatarAction(): Promise<ActionResult<void>> {
  try {
    await authenticatedServerRequest<void>({
      path: PROFILE_ENDPOINTS.avatar,
      method: 'DELETE',
    });
    return { ok: true, data: undefined };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}

export async function resendVerificationEmailAction(): Promise<ActionResult<void>> {
  try {
    await authenticatedServerRequest<void>({
      path: PROFILE_ENDPOINTS.resendVerification,
      method: 'POST',
    });
    return { ok: true, data: undefined };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}
