
"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Suspense } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  FolderKanban,
  Plus,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Circle,
  Trash2,
  X,
  ListTodo,
  Pencil,
} from "lucide-react";

import { useProject } from "@/hooks/useProjects";

import {
  useTasks,
  useCreateTask,
  useUpdateTask,
  useDeleteTask,
} from "@/hooks/useTasks";

import type {
  Task,
  TaskStatus,
  TaskPriority,
} from "@/types/task.types";

const statusStyles: Record<TaskStatus, string> = {
  TODO: "bg-slate-100 text-slate-700",
  IN_PROGRESS: "bg-blue-50 text-blue-700",
  IN_REVIEW: "bg-amber-50 text-amber-700",
  DONE: "bg-emerald-50 text-emerald-700",
};

const priorityStyles: Record<TaskPriority, string> = {
  LOW: "bg-slate-100 text-slate-600",
  MEDIUM: "bg-blue-50 text-blue-700",
  HIGH: "bg-orange-50 text-orange-700",
  URGENT: "bg-red-50 text-red-700",
};

function formatDate(date: string | null) {
  if (!date) return "Not set";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function ProjectDetailsContent() {
  const params = useParams<{ projectId: string }>();
  const router = useRouter();

  const projectId = params.projectId;

  const {
    data: project,
    isLoading: projectLoading,
    isError: projectError,
    refetch: refetchProject,
  } = useProject(projectId);

  const {
    data: tasks = [],
    isLoading: tasksLoading,
    isError: tasksError,
    refetch: refetchTasks,
  } = useTasks(projectId);

  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const [modalOpen, setModalOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [taskPriority, setTaskPriority] =
    useState<TaskPriority>("MEDIUM");
  const [taskDueDate, setTaskDueDate] = useState("");
  const [formError, setFormError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const completedTasks = tasks.filter(
    (task) => task.status === "DONE"
  ).length;

  const totalTasks = tasks.length;

  const progress =
    totalTasks > 0
      ? Math.round((completedTasks / totalTasks) * 100)
      : 0;

  const pendingTasks = tasks.filter(
    (task) => task.status === "TODO"
  ).length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "IN_PROGRESS"
  ).length;

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(search.toLowerCase()) ||
      (task.description ?? "")
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "ALL" || task.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const openTaskModal = () => {
    setTaskTitle("");
    setTaskDescription("");
    setTaskPriority("MEDIUM");
    setTaskDueDate("");
    setFormError("");
    setModalOpen(true);
  };

  const closeTaskModal = () => {
    setModalOpen(false);
    setFormError("");
  };

  const handleCreateTask = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setFormError("");

    if (!taskTitle.trim()) {
      setFormError("Please enter a task title.");
      return;
    }

    try {
      await createTask.mutateAsync({
        title: taskTitle.trim(),
        description: taskDescription.trim(),
        priority: taskPriority,
        projectId,
        ...(taskDueDate ? { dueDate: taskDueDate } : {}),
      });

      closeTaskModal();
    } catch {
      setFormError(
        "Unable to create task. Please check your permissions and try again."
      );
    }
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

  const handleDeleteTask = async (task: Task) => {
    const confirmed = window.confirm(
      `Delete task "${task.title}"?`
    );

    if (!confirmed) return;

    try {
      await deleteTask.mutateAsync({
        id: task.id,
        projectId,
      });
    } catch {
      window.alert("Unable to delete task.");
    }
  };

  if (projectLoading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
        Loading project details...
      </div>
    );
  }

  if (projectError || !project) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <FolderKanban
          size={36}
          className="mx-auto text-slate-400"
        />
        <h2 className="mt-4 font-semibold text-slate-900">
          Project not found
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Unable to load this project.
        </p>
        <button
          onClick={() => refetchProject()}
          className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Back navigation */}
      <Link
        href="/projects"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600"
      >
        <ArrowLeft size={17} />
        Back to Projects
      </Link>

      {/* Project heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="flex min-w-0 items-start gap-3">
          <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
            <FolderKanban size={26} />
          </div>

          <div className="min-w-0">
            <h1 className="break-words text-2xl font-bold text-slate-900">
              {project.name}
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              {project.description ||
                "No project description added."}
            </p>

            <span className="mt-3 inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              {project.status.replace("_", " ")}
            </span>
          </div>
        </div>

        <Link
          href="/projects"
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
        >
          <Pencil size={16} />
          Manage Projects
        </Link>
      </div>

      {/* Project information */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
              <CalendarDays size={21} />
            </div>
            <div>
              <p className="text-xs text-slate-500">
                Start Date
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {formatDate(project.startDate)}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-amber-50 p-3 text-amber-600">
              <Clock3 size={21} />
            </div>
            <div>
              <p className="text-xs text-slate-500">
                Due Date
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {formatDate(project.dueDate)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Task statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Tasks",
            value: totalTasks,
            icon: ListTodo,
            color: "text-indigo-600",
            bg: "bg-indigo-50",
          },
          {
            label: "Completed",
            value: completedTasks,
            icon: CheckCircle2,
            color: "text-emerald-600",
            bg: "bg-emerald-50",
          },
          {
            label: "In Progress",
            value: inProgressTasks,
            icon: Clock3,
            color: "text-blue-600",
            bg: "bg-blue-50",
          },
          {
            label: "To Do",
            value: pendingTasks,
            icon: Circle,
            color: "text-slate-600",
            bg: "bg-slate-100",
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

      {/* Progress */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-slate-900">
              Project Progress
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Based on completed tasks
            </p>
          </div>

          <span className="text-xl font-bold text-indigo-600">
            {progress}%
          </span>
        </div>

        <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="mt-2 text-xs text-slate-500">
          {completedTasks} of {totalTasks} tasks completed
        </p>
      </div>

      {/* Tasks heading */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Project Tasks
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage all tasks belonging to this project.
          </p>
        </div>

        <button
          onClick={openTaskModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <Plus size={18} />
          Add Task
        </button>
      </div>

      {/* Task search */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search project tasks..."
          className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
        />

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
        >
          <option value="ALL">All statuses</option>
          <option value="TODO">To Do</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="IN_REVIEW">In Review</option>
          <option value="DONE">Done</option>
        </select>
      </div>

      {/* Task list */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {tasksLoading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading project tasks...
          </div>
        ) : tasksError ? (
          <div className="p-10 text-center">
            <p className="text-sm text-red-600">
              Unable to load tasks.
            </p>
            <button
              onClick={() => refetchTasks()}
              className="mt-3 text-sm font-semibold text-indigo-600"
            >
              Try again
            </button>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="p-12 text-center">
            <ListTodo
              size={32}
              className="mx-auto text-slate-400"
            />
            <h3 className="mt-3 font-semibold text-slate-900">
              No tasks found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Create a task or change your filters.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredTasks.map((task) => (
              <div
                key={task.id}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <h3 className="break-words text-sm font-semibold text-slate-900">
                    {task.title}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {task.description ||
                      "No description added."}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${priorityStyles[task.priority]}`}
                    >
                      {task.priority}
                    </span>

                    <span className="flex items-center gap-1 text-xs text-slate-400">
                      <CalendarDays size={13} />
                      {formatDate(task.dueDate)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={task.status}
                    onChange={(event) =>
                      handleStatusChange(
                        task,
                        event.target.value as TaskStatus
                      )
                    }
                    disabled={updateTask.isPending}
                    className={`rounded-lg border-0 px-3 py-2 text-xs font-semibold outline-none ${statusStyles[task.status]}`}
                    aria-label={`Status of ${task.title}`}
                  >
                    <option value="TODO">To Do</option>
                    <option value="IN_PROGRESS">
                      In Progress
                    </option>
                    <option value="IN_REVIEW">In Review</option>
                    <option value="DONE">Done</option>
                  </select>

                  <select
                    value={task.priority}
                    onChange={(event) =>
                      handlePriorityChange(
                        task,
                        event.target.value as TaskPriority
                      )
                    }
                    disabled={updateTask.isPending}
                    className={`rounded-lg border-0 px-3 py-2 text-xs font-semibold outline-none ${priorityStyles[task.priority]}`}
                    aria-label={`Priority of ${task.title}`}
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>

                  <button
                    onClick={() => handleDeleteTask(task)}
                    disabled={deleteTask.isPending}
                    title="Delete task"
                    aria-label={`Delete ${task.title}`}
                    className="rounded-lg border border-slate-200 p-2 text-red-500 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create task modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Create Task
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Add a task to {project.name}.
                </p>
              </div>

              <button
                onClick={closeTaskModal}
                aria-label="Close modal"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <form
              onSubmit={handleCreateTask}
              className="space-y-4 p-5"
            >
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Task title *
                </label>

                <input
                  required
                  value={taskTitle}
                  onChange={(event) =>
                    setTaskTitle(event.target.value)
                  }
                  placeholder="Enter task title"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Description
                </label>

                <textarea
                  rows={3}
                  value={taskDescription}
                  onChange={(event) =>
                    setTaskDescription(event.target.value)
                  }
                  placeholder="Describe this task..."
                  className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Priority
                </label>

                <select
                  value={taskPriority}
                  onChange={(event) =>
                    setTaskPriority(
                      event.target.value as TaskPriority
                    )
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Due date
                </label>

                <input
                  type="date"
                  value={taskDueDate}
                  onChange={(event) =>
                    setTaskDueDate(event.target.value)
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              {formError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={closeTaskModal}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={createTask.isPending}
                  className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {createTask.isPending
                    ? "Creating..."
                    : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
  
}
export default function ProjectDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          Loading project details...
        </div>
      }
    >
      <ProjectDetailsContent />
    </Suspense>
  );
}

