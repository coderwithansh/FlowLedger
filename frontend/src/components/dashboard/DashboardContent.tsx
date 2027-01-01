
"use client";

import { useState } from "react";
import Link from "next/link";

import {
  FolderKanban,
  CheckCircle2,
  Clock3,
  AlertCircle,
  Plus,
  ArrowRight,
  Activity,
  X,
  Loader2,
  Building2,
} from "lucide-react";

import { useQueries } from "@tanstack/react-query";

import StatCard from "@/components/dashboard/StatCard";
import { useProjects } from "@/hooks/useProjects";
import { useTasks } from "@/hooks/useTasks";
import { useActivities } from "@/hooks/useActivities";
import {
  useCreateWorkspace,
} from "@/hooks/useWorkspaces";
import { useWorkspaceStore } from "@/store/workspace.store";
import taskService from "@/services/task.service";

export const instant = false;

export default function DashboardPage() {
  const selectedWorkspace = useWorkspaceStore(
    (state) => state.selectedWorkspace
  );

  const createWorkspace = useCreateWorkspace();

  const [modalOpen, setModalOpen] = useState(false);
  const [workspaceName, setWorkspaceName] = useState("");
  const [formError, setFormError] = useState("");

  const {
    data: allProjects = [],
    isLoading: projectsLoading,
    isError: projectsError,
  } = useProjects();

  const workspaceProjects = allProjects.filter(
    (project) => project.workspaceId === selectedWorkspace?.id
  );

  const taskQueries = useQueries({
    queries: workspaceProjects.map((project) => ({
      queryKey: ["tasks", project.id],
      queryFn: () => taskService.getTasks(project.id),
      enabled: Boolean(project.id),
    })),
  });

  const {
    data: activityResult,
    isLoading: activitiesLoading,
  } = useActivities(selectedWorkspace?.id ?? "", 1, 5);

  const allTasks = taskQueries.flatMap(
    (query) => query.data ?? []
  );

  const tasksLoading = taskQueries.some(
    (query) => query.isLoading
  );

  const completedTasks = allTasks.filter(
    (task) => task.status === "DONE"
  );

  const pendingTasks = allTasks.filter(
    (task) => task.status !== "DONE"
  );

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const overdueTasks = allTasks.filter((task) => {
    if (!task.dueDate || task.status === "DONE") return false;

    const dueDate = new Date(task.dueDate);
    dueDate.setHours(0, 0, 0, 0);

    return dueDate < today;
  });

  const activities = activityResult?.activities ?? [];

  const handleCreateWorkspace = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const name = workspaceName.trim();

    if (!name) {
      setFormError("Please enter a workspace name.");
      return;
    }

    setFormError("");

    try {
      await createWorkspace.mutateAsync({ name });

      setWorkspaceName("");
      setModalOpen(false);
    } catch (error) {
      console.error("Workspace creation failed:", error);

      setFormError(
        error instanceof Error
          ? error.message
          : "Unable to create workspace. Please try again."
      );
    }
  };

  const getProjectProgress = (projectId: string) => {
    const projectTasks =
      taskQueries[
        workspaceProjects.findIndex(
          (project) => project.id === projectId
        )
      ]?.data ?? [];

    if (projectTasks.length === 0) return 0;

    const completed = projectTasks.filter(
      (task) => task.status === "DONE"
    ).length;

    return Math.round((completed / projectTasks.length) * 100);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatAction = (action: string) => {
    return action
      .replaceAll("_", " ")
      .toLowerCase()
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  return (
    <div className="space-y-8">
      {/* Page heading and actions */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Dashboard
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Welcome back! Here's what's happening with your projects.
          </p>

          {selectedWorkspace && (
            <p className="mt-2 text-xs font-medium text-indigo-600">
              Workspace: {selectedWorkspace.name}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => {
              setFormError("");
              setWorkspaceName("");
              setModalOpen(true);
            }}
            className="flex items-center justify-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
          >
            <Building2 size={18} />
            Create Workspace
          </button>

          <Link
            href="/projects"
            className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Plus size={18} />
            Create Project
          </Link>
        </div>
      </div>

      {!selectedWorkspace && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
          <h2 className="font-semibold text-amber-900">
            No workspace selected
          </h2>

          <p className="mt-1 text-sm text-amber-800">
            Create a workspace to start managing your projects and tasks.
          </p>

          <button
            type="button"
            onClick={() => {
              setFormError("");
              setWorkspaceName("");
              setModalOpen(true);
            }}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Plus size={17} />
            Create Your First Workspace
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Projects"
          value={projectsLoading ? "..." : String(workspaceProjects.length)}
          change="In selected workspace"
          icon={FolderKanban}
        />

        <StatCard
          title="Completed Tasks"
          value={tasksLoading ? "..." : String(completedTasks.length)}
          change="Successfully completed"
          icon={CheckCircle2}
        />

        <StatCard
          title="Pending Tasks"
          value={tasksLoading ? "..." : String(pendingTasks.length)}
          change="Still in progress"
          icon={Clock3}
        />

        <StatCard
          title="Overdue Tasks"
          value={tasksLoading ? "..." : String(overdueTasks.length)}
          change="Needs attention"
          icon={AlertCircle}
        />
      </div>

      {/* Projects */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Recent Projects
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Track your workspace projects
            </p>
          </div>

          <Link
            href="/projects"
            className="flex items-center gap-1 text-sm font-medium text-indigo-600"
          >
            View all <ArrowRight size={16} />
          </Link>
        </div>

        {projectsLoading ? (
          <p className="py-6 text-center text-sm text-slate-500">
            Loading projects...
          </p>
        ) : projectsError ? (
          <p className="py-6 text-center text-sm text-red-500">
            Unable to load projects. Please try again.
          </p>
        ) : !selectedWorkspace ? (
          <p className="py-6 text-center text-sm text-slate-500">
            Create or select a workspace to view projects.
          </p>
        ) : workspaceProjects.length === 0 ? (
          <div className="py-8 text-center">
            <FolderKanban
              className="mx-auto mb-3 text-slate-300"
              size={32}
            />

            <p className="text-sm font-medium text-slate-700">
              No projects in this workspace yet.
            </p>

            <Link
              href="/projects"
              className="mt-3 inline-block text-sm font-medium text-indigo-600 hover:underline"
            >
              Create your first project
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {workspaceProjects.slice(0, 5).map((project) => {
              const progress = getProjectProgress(project.id);

              return (
                <Link
                  href={`/projects/${project.id}`}
                  key={project.id}
                  className="block rounded-lg transition hover:bg-slate-50"
                >
                  <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-800">
                        {project.name}
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        {project.description || "No description provided"}
                      </p>
                    </div>

                    <span className="h-fit w-fit rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                      {formatAction(project.status)}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-600 transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <span className="text-xs font-semibold text-slate-600">
                      {tasksLoading ? "..." : `${progress}%`}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Activities */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2">
          <Activity size={19} className="text-indigo-600" />

          <h2 className="font-semibold text-slate-900">
            Recent Activities
          </h2>
        </div>

        <div className="mt-5 space-y-5">
          {activitiesLoading ? (
            <p className="text-sm text-slate-500">
              Loading activities...
            </p>
          ) : activities.length === 0 ? (
            <p className="text-sm text-slate-500">
              No recent activities in this workspace.
            </p>
          ) : (
            activities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-start gap-3"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                  <Activity size={17} />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-700">
                    {activity.description ||
                      formatAction(activity.action)}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {formatDate(activity.createdAt)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Create Workspace Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              if (!createWorkspace.isPending) {
                setModalOpen(false);
              }
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-workspace-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2
                  id="create-workspace-title"
                  className="text-lg font-bold text-slate-900"
                >
                  Create Workspace
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Create a shared space for your team.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                disabled={createWorkspace.isPending}
                aria-label="Close modal"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateWorkspace}>
              <label
                htmlFor="workspace-name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Workspace Name
              </label>

              <input
                id="workspace-name"
                type="text"
                value={workspaceName}
                onChange={(event) => {
                  setWorkspaceName(event.target.value);
                  setFormError("");
                }}
                placeholder="e.g. Development Team"
                maxLength={100}
                autoFocus
                disabled={createWorkspace.isPending}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
              />

              {formError && (
                <p className="mt-2 text-sm text-red-600">
                  {formError}
                </p>
              )}

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={createWorkspace.isPending}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    createWorkspace.isPending ||
                    !workspaceName.trim()
                  }
                  className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {createWorkspace.isPending && (
                    <Loader2 size={16} className="animate-spin" />
                  )}

                  {createWorkspace.isPending
                    ? "Creating..."
                    : "Create Workspace"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
