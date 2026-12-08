import { unwrapActionResult } from '@/lib/server-api/action-result';
import {
  getSessionsAction,
  revokeAllOtherSessionsAction,
  revokeSessionAction,
} from '../actions/sessions.actions';
import type { SessionItem } from '../types/sessions.types';

export const sessionsApi = {
  async getSessions(): Promise<SessionItem[]> {
    return unwrapActionResult(await getSessionsAction());
  },

  async revokeSession(sessionId: string): Promise<void> {
    return unwrapActionResult(await revokeSessionAction(sessionId));
  },

  async revokeAllOtherSessions(): Promise<void> {
    return unwrapActionResult(await revokeAllOtherSessionsAction());
  },
};
