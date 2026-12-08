import { unwrapActionResult } from '@/lib/server-api/action-result';
import { getActivityAction } from '../actions/dashboard.actions';
import type { DashboardActivityItem } from '../types/dashboard.types';

export const dashboardApi = {
  async getActivity(params: { page: number; limit: number }): Promise<DashboardActivityItem[]> {
    return unwrapActionResult(await getActivityAction(params));
  },
};
