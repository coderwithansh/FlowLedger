
"use client";

import { useMemo, useState } from "react";
import { useQueries } from "@tanstack/react-query";
import { Plus, ListTodo, CheckCircle2, Clock3, AlertCircle } from "lucide-react";

import { useProjects } from "@/hooks/useProjects";

import {
  useCreateTask,
  useUpdateTask,
  useDeleteTask,
  useAssignTask,
} from "@/hooks/useTasks";

import { useWorkspaceMembers } from "@/hooks/useWorkspaces";
import { useWorkspaceStore } from "@/store/workspace.store";

import taskService from "@/services/task.service";

import TaskFilters from "@/components/tasks/TaskFilters";
import TaskCard from "@/components/tasks/TaskCard";
import TaskFormModal from "@/components/tasks/TaskFormModal";

import type {
  Task,
  TaskStatus,
  TaskPriority,
} from "@/types/task.types";

export default function TasksPage() {
  const { selectedWorkspace } = useWorkspaceStore();

  const { data: allProjects = [], isLoading: projectsLoading } =
    useProjects();

  const projects = useMemo(
    () =>
      allProjects.filter(
        (project) =>
          project.workspaceId === selectedWorkspace?.id
      ),
    [allProjects, selectedWorkspace?.id]
  );

  const taskQueries = useQueries({
    queries: projects.map((project) => ({
      queryKey: ["tasks", project.id],
      queryFn: () => taskService.getTasks(project.id),
      enabled: Boolean(selectedWorkspace?.id),
    })),
  });

  const {
    data: members = [],
    isLoading: membersLoading,
  } = useWorkspaceMembers(selectedWorkspace?.id ?? "");

  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const assignTask = useAssignTask();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const tasks = useMemo(
    () => taskQueries.flatMap((query) => query.data ?? []),
    [taskQueries]
  );

  const projectNames = useMemo(
    () =>
      new Map(
        projects.map((project) => [project.id, project.name])
      ),
    [projects]
  );

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(search.toLowerCase()) ||
        (task.description ?? "")
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "ALL" ||
        task.status === statusFilter;

      const matchesPriority =
        priorityFilter === "ALL" ||
        task.priority === priorityFilter;

      return (
        matchesSearch && matchesStatus && matchesPriority
      );
    });
  }, [tasks, search, statusFilter, priorityFilter]);

  const completedCount = tasks.filter(
    (task) => task.status === "DONE"
  ).length;

  const inProgressCount = tasks.filter(
    (task) => task.status === "IN_PROGRESS"
  ).length;

  const todoCount = tasks.filter(
    (task) => task.status === "TODO"
  ).length;

  const overdueCount = tasks.filter((task) => {
    if (!task.dueDate || task.status === "DONE") return false;

    return (
      new Date(task.dueDate).getTime() <
      new Date(new Date().toDateString()).getTime()
    );
  }).length;

  const loading =
    projectsLoading ||
    taskQueries.some((query) => query.isLoading);

  const hasTaskError = taskQueries.some(
    (query) => query.isError
  );

  const openCreateModal = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingTask(null);
  };

  const handleSubmit = async (data: {
    title: string;
    description: string;
    priority: TaskPriority;
    dueDate: string;
    projectId: string;
    assigneeId: string | null;
  }) => {
    if (editingTask) {
      await updateTask.mutateAsync({
        id: editingTask.id,
        data: {
          title: data.title,
          description: data.description || null,
          priority: data.priority,
          dueDate: data.dueDate || null,
        },
      });

      if (editingTask.assigneeId !== data.assigneeId) {
        await assignTask.mutateAsync({
          id: editingTask.id,
          data: {
            assigneeId: data.assigneeId,
          },
        });
      }
    } else {
      await createTask.mutateAsync({
        title: data.title,
        description: data.description,
        priority: data.priority,
        projectId: data.projectId,
        assigneeId: data.assigneeId,
        ...(data.dueDate
          ? { dueDate: data.dueDate }
          : {}),
      });
    }

    closeModal();
  };

  const handleStatusChange = async (
    task: Task,
    status: TaskStatus
  ) => {
    try {
      await updateTask.mutateAsync({
        id: task.id,
        data: { status },
      });
    } catch {
      window.alert("Unable to update task status.");
    }
  };

  const handlePriorityChange = async (
    task: Task,
    priority: TaskPriority
  ) => {
    try {
      await updateTask.mutateAsync({
        id: task.id,
        data: { priority },
      });
    } catch {
      window.alert("Unable to update task priority.");
    }
  };

  const handleAssigneeChange = async (
    task: Task,
    assigneeId: string | null
  ) => {
    try {
      await assignTask.mutateAsync({
        id: task.id,
        data: { assigneeId },
      });
    } catch {
      window.alert("Unable to update task assignment.");
    }
  };

  const handleDelete = async (task: Task) => {
    if (
      !window.confirm(
        `Are you sure you want to delete "${task.title}"?`
      )
    ) {
      return;
    }

    try {
      await deleteTask.mutateAsync({
        id: task.id,
        projectId: task.projectId,
      });
    } catch {
      window.alert("Unable to delete task.");
    }
  };

  if (!selectedWorkspace) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <ListTodo
          size={35}
          className="mx-auto text-slate-400"
        />
        <h2 className="mt-4 font-semibold text-slate-900">
          Select a workspace
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Select a workspace from the sidebar to manage tasks.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            My Tasks
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage and track tasks across your workspace projects.
          </p>
          <p className="mt-2 text-xs font-medium text-indigo-600">
            Workspace: {selectedWorkspace.name}
          </p>
        </div>

        <button
          onClick={openCreateModal}
          disabled={projects.length === 0}
          className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={18} />
          Create Task
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Tasks",
            value: tasks.length,
            icon: ListTodo,
            color: "text-indigo-600",
            bg: "bg-indigo-50",
          },
          {
            label: "Completed",
            value: completedCount,
            icon: CheckCircle2,
            color: "text-emerald-600",
            bg: "bg-emerald-50",
          },
          {
            label: "In Progress",
            value: inProgressCount,
            icon: Clock3,
            color: "text-blue-600",
            bg: "bg-blue-50",
          },
          {
            label: "Overdue",
            value: overdueCount,
            icon: AlertCircle,
            color: "text-red-600",
            bg: "bg-red-50",
          },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div
                className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg ${stat.bg} ${stat.color}`}
              >
                <Icon size={20} />
              </div>

              <p className="text-sm text-slate-500">
                {stat.label}
              </p>

              <p className="mt-1 text-2xl font-bold text-slate-900">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <TaskFilters
        search={search}
        status={statusFilter}
        priority={priorityFilter}
        onSearchChange={setSearch}
        onStatusChange={setStatusFilter}
        onPriorityChange={setPriorityFilter}
      />

      {/* Task list */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              All Tasks
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Showing {filteredTasks.length} of {tasks.length} tasks
            </p>
          </div>
        </div>

        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            Loading workspace tasks...
          </div>
        ) : hasTaskError ? (
          <div className="rounded-xl border border-red-200 bg-white p-10 text-center">
            <p className="text-sm text-red-600">
              Some project tasks could not be loaded.
            </p>
            <button
              onClick={() =>
                taskQueries.forEach((query) => query.refetch())
              }
              className="mt-3 text-sm font-semibold text-indigo-600"
            >
              Try again
            </button>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
            <ListTodo
              size={34}
              className="mx-auto text-slate-400"
            />
            <h3 className="mt-3 font-semibold text-slate-900">
              {tasks.length === 0
                ? "No tasks yet"
                : "No matching tasks"}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {tasks.length === 0
                ? "Create your first task to get started."
                : "Try changing your search or filters."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                projectName={
                  projectNames.get(task.projectId) ??
                  "Unknown Project"
                }
                members={members}
                onEdit={openEditModal}
                onDelete={handleDelete}
                onStatusChange={handleStatusChange}
                onPriorityChange={handlePriorityChange}
                onAssigneeChange={handleAssigneeChange}
              />
            ))}
          </div>
        )}
      </div>

      {/* Create / Edit modal */}
      {modalOpen && (
        <TaskFormModal
          key={editingTask?.id ?? "new-task"}
          task={editingTask}
          projects={projects}
          members={members}
          onClose={closeModal}
          onSubmit={handleSubmit}
        />
      )}

      {membersLoading && (
        <p className="text-xs text-slate-400">
          Loading workspace members...
        </p>
      )}

      {projects.length === 0 && !projectsLoading && (
        <p className="text-sm text-amber-600">
          Create a project first before adding tasks.
        </p>
      )}

      {todoCount > 0 && (
        <p className="text-xs text-slate-400">
          {todoCount} tasks are waiting to be started.
        </p>
      )}
    </div>
  );
}
