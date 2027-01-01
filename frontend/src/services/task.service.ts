import api from "@/lib/axios";

import type {
  Task,
  CreateTaskRequest,
  UpdateTaskRequest,
  AssignTaskRequest,
  TaskResponse,
  TasksResponse,
} from "@/types/task.types";

const taskService = {
  // Get tasks belonging to a specific project.
  async getTasks(projectId: string): Promise<Task[]> {
    const response = await api.get<TasksResponse>("/tasks", {
      params: { projectId },
    });

    return response.data.data.tasks;
  },

  // Get one task by ID.
  async getTaskById(id: string): Promise<Task> {
    const response = await api.get<TaskResponse>(`/tasks/${id}`);

    return response.data.data.task;
  },

  // Create a task.
  async createTask(data: CreateTaskRequest): Promise<Task> {
    const response = await api.post<TaskResponse>("/tasks", data);

    return response.data.data.task;
  },

  // Update a task.
  async updateTask(
    id: string,
    data: UpdateTaskRequest
  ): Promise<Task> {
    const response = await api.patch<TaskResponse>(
      `/tasks/${id}`,
      data
    );

    return response.data.data.task;
  },

  // Assign or unassign a task.
  async assignTask(
    id: string,
    data: AssignTaskRequest
  ): Promise<Task> {
    const response = await api.patch<TaskResponse>(
      `/tasks/${id}/assign`,
      data
    );

    return response.data.data.task;
  },

  // Delete a task.
  async deleteTask(id: string): Promise<void> {
    await api.delete(`/tasks/${id}`);
  },
};

export default taskService;
