'use server';

import {
  authenticatedServerRequest,
  serializeServerError,
} from '@/lib/server-api';
import type { ActionResult } from '@/lib/server-api/action-result';
import { SESSIONS_ENDPOINTS } from '../constants/sessions.constants';
import type { SessionItem } from '../types/sessions.types';

export async function getSessionsAction(): Promise<ActionResult<SessionItem[]>> {
  try {
    const data = await authenticatedServerRequest<SessionItem[]>({
      path: SESSIONS_ENDPOINTS.list,
    });
    return { ok: true, data: Array.isArray(data) ? data : [] };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}

export async function revokeSessionAction(sessionId: string): Promise<ActionResult<void>> {
  try {
    await authenticatedServerRequest<void>({
      path: SESSIONS_ENDPOINTS.revoke(sessionId),
      method: 'POST',
    });
    return { ok: true, data: undefined };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}

export async function revokeAllOtherSessionsAction(): Promise<ActionResult<void>> {
  try {
    await authenticatedServerRequest<void>({
      path: SESSIONS_ENDPOINTS.revokeAllOther,
      method: 'POST',
    });
    return { ok: true, data: undefined };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}
