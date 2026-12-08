'use server';

import {
  authenticatedServerRequest,
  serializeServerError,
} from '@/lib/server-api';
import type { ActionResult } from '@/lib/server-api/action-result';
import { SECURITY_ENDPOINTS } from '../constants/security.constants';
import type {
  DeviceItem,
  MfaSetupPayload,
  PaginatedSecurityEvents,
  PasskeyItem,
} from '../types/security.types';

export async function changePasswordAction(
  currentPassword: string,
  newPassword: string
): Promise<ActionResult<void>> {
  try {
    await authenticatedServerRequest<void>({
      path: SECURITY_ENDPOINTS.changePassword,
      method: 'POST',
      body: { currentPassword, newPassword },
    });
    return { ok: true, data: undefined };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}

export async function setupMfaAction(): Promise<ActionResult<MfaSetupPayload>> {
  try {
    const data = await authenticatedServerRequest<MfaSetupPayload>({
      path: SECURITY_ENDPOINTS.mfaSetup,
      method: 'POST',
    });
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}

export async function verifyMfaAction(
  code: string
): Promise<ActionResult<{ backupCodes?: string[] }>> {
  try {
    const data = await authenticatedServerRequest<{ backupCodes?: string[] }>({
      path: SECURITY_ENDPOINTS.mfaVerify,
      method: 'POST',
      body: { code: code.trim() },
    });
    return { ok: true, data: data ?? {} };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}

export async function disableMfaAction(code = ''): Promise<ActionResult<void>> {
  try {
    await authenticatedServerRequest<void>({
      path: SECURITY_ENDPOINTS.mfaDisable,
      method: 'POST',
      body: { code: code.trim() },
    });
    return { ok: true, data: undefined };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}

export async function getDevicesAction(): Promise<ActionResult<DeviceItem[]>> {
  try {
    const data = await authenticatedServerRequest<DeviceItem[]>({
      path: SECURITY_ENDPOINTS.devices,
    });
    return { ok: true, data: Array.isArray(data) ? data : [] };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}

export async function removeDeviceAction(deviceId: string): Promise<ActionResult<void>> {
  try {
    await authenticatedServerRequest<void>({
      path: SECURITY_ENDPOINTS.removeDevice(deviceId),
      method: 'DELETE',
    });
    return { ok: true, data: undefined };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}

export async function getPasskeysAction(): Promise<ActionResult<PasskeyItem[]>> {
  try {
    const data = await authenticatedServerRequest<PasskeyItem[]>({
      path: SECURITY_ENDPOINTS.passkeys,
    });
    return { ok: true, data: Array.isArray(data) ? data : [] };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}

export async function registerPasskeyAction(): Promise<ActionResult<PasskeyItem>> {
  try {
    const data = await authenticatedServerRequest<PasskeyItem>({
      path: SECURITY_ENDPOINTS.passkeys,
      method: 'POST',
    });
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}

export async function getSecurityEventsAction(params: {
  page: number;
  limit: number;
  eventType?: string;
}): Promise<ActionResult<PaginatedSecurityEvents>> {
  try {
    const data = await authenticatedServerRequest<PaginatedSecurityEvents>({
      path: SECURITY_ENDPOINTS.events,
      query: params,
    });
    return {
      ok: true,
      data: data ?? { data: [] },
    };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}
