'use server';

import { createSessionHandoffToken, signIn, signOut } from '@/auth';
import {
  authenticatedServerRequest,
  serializeServerError,
  serverApi,
} from '@/lib/server-api';
import type { ActionResult } from '@/lib/server-api/action-result';
import { AUTH_ENDPOINTS } from '../constants/auth.constants';
import type { CurrentUser } from '../types/identity.types';
import type {
  ForgotPasswordFormData,
  MFASetupFormData,
  MFASetupResponse,
  OAuthProvider,
  OtpLoginRequestFormData,
  OtpLoginVerifyFormData,
  ResetPasswordFormData,
  SignInFormData,
  SignInResponse,
  SignUpPayload,
  SignUpResponse,
  VerifyEmailFormData,
} from '../types/auth.types';

interface BackendTokenPair {
  accessToken: string;
  refreshToken: string;
  tokenType?: string;
  expiresIn: number;
  refreshExpiresIn?: number;
}

interface BackendAuthResult {
  tokens: BackendTokenPair;
  user: CurrentUser;
}

interface BackendSignUpResult {
  user: CurrentUser;
  requiresVerification: boolean;
  tokens?: BackendTokenPair;
}

async function establishAuthJsSession(payload: BackendAuthResult): Promise<void> {
  const handoff = createSessionHandoffToken(payload);
  await signIn('server-handoff', { handoff, redirect: false });
}

export async function signInWithPasswordAction(
  data: SignInFormData
): Promise<ActionResult<SignInResponse>> {
  try {
    const response = await serverApi.post<BackendAuthResult>(
      AUTH_ENDPOINTS.signIn,
      {
        identifier: data.identifier.trim(),
        password: data.password,
        rememberMe: Boolean(data.rememberMe),
      },
      { withAuth: false }
    );
    await establishAuthJsSession(response);
    return { ok: true, data: { user: response.user } };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}

export async function requestOtpLoginAction(
  data: OtpLoginRequestFormData
): Promise<ActionResult<{ expiresIn?: number }>> {
  try {
    const response = await serverApi.post<{ expiresIn?: number }>(
      AUTH_ENDPOINTS.requestOtpLogin,
      { identifier: data.identifier.trim() },
      { withAuth: false }
    );
    return { ok: true, data: response ?? {} };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}

export async function verifyOtpLoginAction(
  data: OtpLoginVerifyFormData
): Promise<ActionResult<SignInResponse>> {
  try {
    const response = await serverApi.post<BackendAuthResult>(
      AUTH_ENDPOINTS.verifyOtpLogin,
      {
        identifier: data.identifier.trim(),
        code: data.code.trim(),
      },
      { withAuth: false }
    );
    await establishAuthJsSession(response);
    return { ok: true, data: { user: response.user } };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}

export async function signUpAction(
  payload: SignUpPayload
): Promise<ActionResult<SignUpResponse>> {
  try {
    const response = await serverApi.post<BackendSignUpResult>(
      AUTH_ENDPOINTS.signUp,
      payload,
      { withAuth: false }
    );
    const authenticated = Boolean(!response.requiresVerification && response.tokens);
    if (authenticated && response.tokens) {
      await establishAuthJsSession({
        user: response.user,
        tokens: response.tokens,
      });
    }
    return {
      ok: true,
      data: {
        user: response.user,
        requiresVerification: response.requiresVerification,
        authenticated,
      },
    };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}

export async function signOutAction(): Promise<ActionResult<void>> {
  try {
    await signOut({ redirect: false });
    return { ok: true, data: undefined };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}

export async function getCurrentUserAction(): Promise<ActionResult<CurrentUser>> {
  try {
    const user = await authenticatedServerRequest<CurrentUser>({
      path: AUTH_ENDPOINTS.me,
    });
    return { ok: true, data: user };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}

export async function forgotPasswordAction(
  data: ForgotPasswordFormData
): Promise<ActionResult<void>> {
  try {
    await serverApi.post<void>(
      AUTH_ENDPOINTS.forgotPassword,
      { identifier: data.identifier.trim(), email: data.identifier.trim() },
      { withAuth: false }
    );
    return { ok: true, data: undefined };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}

export async function resetPasswordAction(
  data: ResetPasswordFormData
): Promise<ActionResult<void>> {
  try {
    await serverApi.post<void>(
      AUTH_ENDPOINTS.resetPassword,
      { token: data.token, password: data.password },
      { withAuth: false }
    );
    return { ok: true, data: undefined };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}

export async function verifyEmailAction(
  data: VerifyEmailFormData
): Promise<ActionResult<void>> {
  try {
    await serverApi.post<void>(
      AUTH_ENDPOINTS.verifyEmail,
      { token: data.token.trim() },
      { withAuth: false }
    );
    return { ok: true, data: undefined };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}

export async function resendVerificationEmailAction(
  identifier?: string
): Promise<ActionResult<void>> {
  try {
    await serverApi.post<void>(
      AUTH_ENDPOINTS.resendVerificationEmail,
      identifier ? { identifier } : undefined,
      { withAuth: false }
    );
    return { ok: true, data: undefined };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}

export async function setupMfaAction(): Promise<ActionResult<MFASetupResponse>> {
  try {
    const data = await authenticatedServerRequest<MFASetupResponse>({
      path: AUTH_ENDPOINTS.mfaSetup,
      method: 'POST',
    });
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}

export async function enableMfaAction(
  data: MFASetupFormData
): Promise<ActionResult<{ backupCodes: string[] }>> {
  try {
    const result = await authenticatedServerRequest<{ backupCodes: string[] }>({
      path: AUTH_ENDPOINTS.mfaEnable,
      method: 'POST',
      body: { code: data.code.trim() },
    });
    return { ok: true, data: result };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}

export async function verifyMfaAction(
  data: MFASetupFormData
): Promise<ActionResult<{ backupCodes: string[] }>> {
  try {
    const result = await authenticatedServerRequest<{ backupCodes: string[] }>({
      path: AUTH_ENDPOINTS.mfaVerify,
      method: 'POST',
      body: { code: data.code.trim() },
    });
    return { ok: true, data: result };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}

export async function exchangeOAuthCodeAction(params: {
  provider?: OAuthProvider | null;
  code: string;
  state?: string | null;
}): Promise<ActionResult<SignInResponse>> {
  try {
    const response = await serverApi.post<BackendAuthResult>(
      AUTH_ENDPOINTS.oauthExchange,
      {
        provider: params.provider ?? undefined,
        code: params.code,
        state: params.state ?? undefined,
      },
      { withAuth: false }
    );
    await establishAuthJsSession(response);
    return { ok: true, data: { user: response.user } };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}
