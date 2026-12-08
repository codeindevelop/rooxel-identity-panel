import { unwrapActionResult } from '@/lib/server-api/action-result';
import { resendVerificationEmailAction } from '../actions/account.actions';

export const accountApi = {
  async resendVerificationEmail(): Promise<void> {
    return unwrapActionResult(await resendVerificationEmailAction());
  },
};
