import { api, ApiError } from '@/lib/api';
import { useAuthStore, type CurrentUser } from '@/store';
import type { SignInFormData, SignUpFormData, ForgotPasswordFormData, ResetPasswordFormData, MFASetupFormData, VerifyEmailFormData } from '../types';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  refreshExpiresIn: number;
}

export interface User extends CurrentUser {
  roles?: string[];
  permissions?: string[];
  firstName?: string;
  lastName?: string;
}

export interface MFASetupResponse {
  secret: string;
  qrCodeUrl: string;
  backupCodes: string[];
}

export const authService = {
  async signIn(data: SignInFormData): Promise<{ tokens: AuthTokens; user: User }> {
    const response = await api.post<{ tokens: AuthTokens; user: User }>('/auth/signin', {
      identifier: data.email,
      password: data.password,
      rememberMe: data.rememberMe,
    });
    return response;
  },

  async signUp(data: SignUpFormData): Promise<{ user: User; requiresVerification: boolean }> {
    const response = await api.post<{ user: User; requiresVerification: boolean }>('/auth/signup', {
      email: data.email,
      username: data.username,
      password: data.password,
      displayName: data.displayName,
    });
    return response;
  },

  async signOut(): Promise<void> {
    const { refreshToken } = useAuthStore.getState();
    if (refreshToken) {
      await api.post('/auth/signout', { refreshToken });
    }
  },

  async refreshTokens(): Promise<AuthTokens> {
    const { refreshToken } = useAuthStore.getState();
    if (!refreshToken) {
      throw new ApiError({
        status: 401,
        kind: 'http',
        messages: ['No refresh token available'],
      });
    }
    const response = await api.post<AuthTokens>('/auth/refresh', { refreshToken });
    return response;
  },

  async forgotPassword(data: ForgotPasswordFormData): Promise<void> {
    await api.post('/auth/password/reset/request', { email: data.email });
  },

  async resetPassword(data: ResetPasswordFormData): Promise<void> {
    await api.post('/auth/password/reset/confirm', {
      token: data.token,
      password: data.password,
    });
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await api.post('/auth/password/change', { currentPassword, newPassword });
  },

  async verifyEmail(data: VerifyEmailFormData): Promise<void> {
    await api.post('/auth/email/verify', { token: data.token });
  },

  async resendVerificationEmail(): Promise<void> {
    await api.post('/auth/email/verify/resend');
  },

  async setupMFA(): Promise<MFASetupResponse> {
    const response = await api.post<MFASetupResponse>('/auth/mfa/setup');
    return response;
  },

  async enableMFA(data: MFASetupFormData): Promise<{ backupCodes: string[] }> {
    const response = await api.post<{ backupCodes: string[] }>('/auth/mfa/enable', { code: data.code });
    return response;
  },

  async disableMFA(password: string): Promise<void> {
    await api.post('/auth/mfa/disable', { password });
  },

  async getMe(): Promise<User> {
    const response = await api.get<User>('/auth/me');
    return response;
  },

  async updateProfile(data: Partial<User>): Promise<User> {
    const response = await api.patch<User>('/auth/me', data);
    return response;
  },

  async uploadAvatar(file: File): Promise<{ avatarUrl: string }> {
    const formData = new FormData();
    formData.append('avatar', file);
    
    const { accessToken } = useAuthStore.getState();
    const response = await fetch('/api/auth/me/avatar', {
      method: 'POST',
      headers: {
        ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
      },
      body: formData,
    });

    if (!response.ok) {
      throw new ApiError({
        status: response.status,
        kind: 'http',
        messages: ['Failed to upload avatar'],
      });
    }

    return response.json();
  },

  async deleteAvatar(): Promise<void> {
    await api.delete('/auth/me/avatar');
  },

  async getSessions(): Promise<Array<{ id: string; device: string; browser: string; os: string; ip: string; location: string; current: boolean; lastActive: string; createdAt: string }>> {
    const response = await api.get<Array<{ id: string; device: string; browser: string; os: string; ip: string; location: string; current: boolean; lastActive: string; createdAt: string }>>('/auth/sessions');
    return response;
  },

  async getDevices(): Promise<Array<{ id: string; name: string; type: string; trusted: boolean; lastActive: string }>> {
    const response = await api.get<Array<{ id: string; name: string; type: string; trusted: boolean; lastActive: string }>>('/auth/devices');
    return response;
  },

  async verifyMfa(data: MFASetupFormData): Promise<{ backupCodes: string[] }> {
    const response = await api.post<{ backupCodes: string[] }>('/auth/mfa/verify', { code: data.code });
    return response;
  },

  async revokeSession(sessionId: string): Promise<void> {
    await api.post(`/auth/sessions/${sessionId}/revoke`);
  },

  async revokeAllSessions(): Promise<void> {
    await api.post('/auth/sessions/revoke-all');
  },

  async removeDevice(deviceId: string): Promise<void> {
    await api.post(`/auth/devices/${deviceId}/remove`);
  },

  async registerPasskey(name?: string): Promise<void> {
    await api.post('/auth/passkeys/register', name ? { name } : {});
  },
};