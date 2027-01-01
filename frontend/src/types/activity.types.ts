export interface Activity {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  description: string | null;
  actorId: string;
  workspaceId: string;
  createdAt: string;
}

export interface ActivityPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ActivitiesResponse {
  success: boolean;
  message: string;
  data: {
    activities: Activity[];
    pagination: ActivityPagination;
  };
}

export interface ActivitiesResult {
  activities: Activity[];
  pagination: ActivityPagination;
}
