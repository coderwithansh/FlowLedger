"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import taskService from "@/services/task.service";

import type {
  CreateTaskRequest,
  UpdateTaskRequest,
  AssignTaskRequest,
} from "@/types/task.types";

export function useTasks(projectId: string) {
  return useQuery({
    queryKey: ["tasks", projectId],
    queryFn: () => taskService.getTasks(projectId),
    enabled: Boolean(projectId),
  });
}

export function useTask(id: string) {
  return useQuery({
    queryKey: ["task", id],
    queryFn: () => taskService.getTaskById(id),
    enabled: Boolean(id),
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTaskRequest) =>
      taskService.createTask(data),

    onSuccess: (task) => {
      queryClient.invalidateQueries({
        queryKey: ["tasks", task.projectId],
      });
    },
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: UpdateTaskRequest;
    }) => taskService.updateTask(id, data),

    onSuccess: (task) => {
      queryClient.invalidateQueries({
        queryKey: ["tasks", task.projectId],
      });

      queryClient.invalidateQueries({
        queryKey: ["task", task.id],
      });
    },
  });
}

export function useAssignTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: AssignTaskRequest;
    }) => taskService.assignTask(id, data),

    onSuccess: (task) => {
      queryClient.invalidateQueries({
        queryKey: ["tasks", task.projectId],
      });

      queryClient.invalidateQueries({
        queryKey: ["task", task.id],
      });
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
    }: {
      id: string;
      projectId: string;
    }) => taskService.deleteTask(id),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["tasks", variables.projectId],
      });
    },
  });
}
