import { unwrapActionResult } from '@/lib/server-api/action-result';
import {
  changePasswordAction,
  disableMfaAction,
  getDevicesAction,
  getPasskeysAction,
  getSecurityEventsAction,
  registerPasskeyAction,
  removeDeviceAction,
  setupMfaAction,
  verifyMfaAction,
} from '../actions/security.actions';
import type {
  DeviceItem,
  MfaSetupPayload,
  PaginatedSecurityEvents,
  PasskeyItem,
} from '../types/security.types';

export const securityApi = {
  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    return unwrapActionResult(await changePasswordAction(currentPassword, newPassword));
  },

  async setupMfa(): Promise<MfaSetupPayload> {
    return unwrapActionResult(await setupMfaAction());
  },

  async verifyMfa(code: string): Promise<{ backupCodes?: string[] }> {
    return unwrapActionResult(await verifyMfaAction(code));
  },

  async disableMfa(code = ''): Promise<void> {
    return unwrapActionResult(await disableMfaAction(code));
  },

  async getDevices(): Promise<DeviceItem[]> {
    return unwrapActionResult(await getDevicesAction());
  },

  async removeDevice(deviceId: string): Promise<void> {
    return unwrapActionResult(await removeDeviceAction(deviceId));
  },

  async getPasskeys(): Promise<PasskeyItem[]> {
    return unwrapActionResult(await getPasskeysAction());
  },

  async registerPasskey(): Promise<PasskeyItem> {
    return unwrapActionResult(await registerPasskeyAction());
  },

  async getSecurityEvents(params: {
    page: number;
    limit: number;
    eventType?: string;
  }): Promise<PaginatedSecurityEvents> {
    return unwrapActionResult(await getSecurityEventsAction(params));
  },
};
