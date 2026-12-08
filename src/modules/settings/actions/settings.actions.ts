'use server';

import {
  authenticatedServerRequest,
  serializeServerError,
} from '@/lib/server-api';
import type { ActionResult } from '@/lib/server-api/action-result';
import type { CurrentUser } from '@/store';
import { SETTINGS_ENDPOINTS } from '../constants/settings.constants';

export async function updateLocalizationAction(payload: {
  locale: string;
  timezone: string;
}): Promise<ActionResult<CurrentUser>> {
  try {
    const user = await authenticatedServerRequest<CurrentUser>({
      path: SETTINGS_ENDPOINTS.updateLocalization,
      method: 'PATCH',
      body: payload,
    });
    return { ok: true, data: user };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}
