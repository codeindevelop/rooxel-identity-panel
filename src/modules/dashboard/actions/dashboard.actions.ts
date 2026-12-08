'use server';

import {
  authenticatedServerRequest,
  serializeServerError,
} from '@/lib/server-api';
import type { ActionResult } from '@/lib/server-api/action-result';
import { DASHBOARD_ENDPOINTS } from '../constants/dashboard.constants';
import type { DashboardActivityItem } from '../types/dashboard.types';

export async function getActivityAction(params: {
  page: number;
  limit: number;
}): Promise<ActionResult<DashboardActivityItem[]>> {
  try {
    const response = await authenticatedServerRequest<
      { data?: DashboardActivityItem[] } | DashboardActivityItem[]
    >({
      path: DASHBOARD_ENDPOINTS.activity,
      query: params,
    });

    if (Array.isArray(response)) {
      return { ok: true, data: response };
    }
    return { ok: true, data: response?.data ?? [] };
  } catch (error) {
    return { ok: false, error: serializeServerError(error) };
  }
}
