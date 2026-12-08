'use server';

import {
  authenticatedServerRequest,
  serializeServerError,
} from '@/lib/server-api';
import type { ActionResult } from '@/lib/server-api/action-result';
import { ACCOUNT_ENDPOINTS } from '../constants/account.constants';

export async function resendVerificationEmailAction(): Promise<ActionResult<void>> {
  try {
    await authenticatedServerRequest<void>({
      path: ACCOUNT_ENDPOINTS.resendVerification,
      method: 'POST',
    });
    return { ok: true, data: undefined };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}
