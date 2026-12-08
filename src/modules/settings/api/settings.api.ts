import { unwrapActionResult } from '@/lib/server-api/action-result';
import type { CurrentUser } from '@/store';
import { updateLocalizationAction } from '../actions/settings.actions';

export const settingsApi = {
  async updateLocalization(payload: {
    locale: string;
    timezone: string;
  }): Promise<CurrentUser> {
    return unwrapActionResult(await updateLocalizationAction(payload));
  },
};
