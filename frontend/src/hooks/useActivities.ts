"use client";

import { useQuery } from "@tanstack/react-query";

import activityService from "@/services/activity.service";

export function useActivities(
  workspaceId: string,
  page = 1,
  limit = 20
) {
  return useQuery({
    queryKey: ["activities", workspaceId, page, limit],

    queryFn: () =>
      activityService.getActivities({
        workspaceId,
        page,
        limit,
      }),

    enabled: Boolean(workspaceId),
  });
}
