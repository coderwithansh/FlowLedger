import api from "@/lib/axios";

import type {
  ActivitiesResponse,
  ActivitiesResult,
} from "@/types/activity.types";

interface GetActivitiesParams {
  workspaceId: string;
  page?: number;
  limit?: number;
}

const activityService = {
  // Get workspace activity history.
  async getActivities(
    params: GetActivitiesParams
  ): Promise<ActivitiesResult> {
    const response = await api.get<ActivitiesResponse>(
      "/activities",
      {
        params: {
          workspaceId: params.workspaceId,
          page: params.page ?? 1,
          limit: params.limit ?? 20,
        },
      }
    );

    return response.data.data;
  },
};

export default activityService;
