
"use client";

import { useEffect, useMemo, useState } from "react";
import { useQueries } from "@tanstack/react-query";
import {
  FolderKanban,
  CheckCircle2,
  ListTodo,
  AlertTriangle,
  RefreshCw,
  BarChart3,
} from "lucide-react";

import AnalyticsStatCard from "@/components/analytics/AnalyticsStatCard";
import TaskStatusChart from "@/components/analytics/TaskStatusChart";
import TaskPriorityChart from "@/components/analytics/TaskPriorityChart";

import { useProjects } from "@/hooks/useProjects";
import { useWorkspaceStore } from "@/store/workspace.store";
import taskService from "@/services/task.service";

import type { Task } from "@/types/task.types";

const STATUS_COLORS: Record<string, string> = {
  TODO: "#94a3b8",
  IN_PROGRESS: "#3b82f6",
  IN_REVIEW: "#f59e0b",
  DONE: "#10b981",
};

const PRIORITY_COLORS: Record<string, string> = {
  LOW: "#94a3b8",
  MEDIUM: "#3b82f6",
  HIGH: "#f59e0b",
  URGENT: "#ef4444",
};

export default function AnalyticsPage() {
  const { selectedWorkspace } = useWorkspaceStore();
  const { data: projects = [], isLoading: projectsLoading, isError: projectsError, refetch: refetchProjects } =
    useProjects();

  const workspaceProjects = useMemo(
    () =>
      selectedWorkspace
        ? projects.filter(
          (project) => project.workspaceId === selectedWorkspace.id
        )
        : [],
    [projects, selectedWorkspace]
  );

  const taskQueries = useQueries({
    queries: workspaceProjects.map((project) => ({
      queryKey: ["tasks", project.id],
      queryFn: () => taskService.getTasks(project.id),
      enabled: Boolean(selectedWorkspace),
    })),
  });

  const tasks = useMemo<Task[]>(
    () => taskQueries.flatMap((query) => query.data ?? []),
    [taskQueries]
  );

  const isLoading =
    projectsLoading || taskQueries.some((query) => query.isLoading);

  const isError =
    projectsError || taskQueries.some((query) => query.isError);

  const statusData = useMemo(
    () => [
      {
        name: "To Do",
        value: tasks.filter((task) => task.status === "TODO").length,
        color: STATUS_COLORS.TODO,
      },
      {
        name: "In Progress",
        value: tasks.filter((task) => task.status === "IN_PROGRESS").length,
        color: STATUS_COLORS.IN_PROGRESS,
      },
      {
        name: "In Review",
        value: tasks.filter((task) => task.status === "IN_REVIEW").length,
        color: STATUS_COLORS.IN_REVIEW,
      },
      {
        name: "Done",
        value: tasks.filter((task) => task.status === "DONE").length,
        color: STATUS_COLORS.DONE,
      },
    ],
    [tasks]
  );

  const priorityData = useMemo(
    () => [
      {
        name: "Low",
        count: tasks.filter((task) => task.priority === "LOW").length,
        color: PRIORITY_COLORS.LOW,
      },
      {
        name: "Medium",
        count: tasks.filter((task) => task.priority === "MEDIUM").length,
        color: PRIORITY_COLORS.MEDIUM,
      },
      {
        name: "High",
        count: tasks.filter((task) => task.priority === "HIGH").length,
        color: PRIORITY_COLORS.HIGH,
      },
      {
        name: "Urgent",
        count: tasks.filter((task) => task.priority === "URGENT").length,
        color: PRIORITY_COLORS.URGENT,
      },
    ],
    [tasks]
  );

  const completedTasks = tasks.filter(
    (task) => task.status === "DONE"
  ).length;

  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    const currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);
    setToday(currentDate);
  }, []);

  const overdueTasks = today
    ? tasks.filter((task) => {
      if (!task.dueDate || task.status === "DONE") return false;

      const dueDate = new Date(
        `${task.dueDate.slice(0, 10)}T00:00:00`
      );

      return dueDate < today;
    }).length
    : 0;

  const completionRate =
    tasks.length > 0
      ? Math.round((completedTasks / tasks.length) * 100)
      : 0;

  const activeProjects = workspaceProjects.filter(
    (project) => project.status === "ACTIVE"
  ).length;

  const completedProjects = workspaceProjects.filter(
    (project) => project.status === "COMPLETED"
  ).length;

  const onHoldProjects = workspaceProjects.filter(
    (project) => project.status === "ON_HOLD"
  ).length;

  if (!selectedWorkspace) {
    return (
      <main className="p-6 md:p-8">
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-6">
          <h2 className="font-semibold text-amber-900">
            No workspace selected
          </h2>
          <p className="mt-1 text-sm text-amber-700">
            Select a workspace from the sidebar to view its analytics.
          </p>
        </div>
      </main>
    );
  }

  if (isLoading) {
    return (
      <main className="space-y-6 p-6 md:p-8">
        <div className="h-12 w-64 animate-pulse rounded-lg bg-slate-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-32 animate-pulse rounded-xl bg-slate-200"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <div className="h-80 animate-pulse rounded-xl bg-slate-200" />
          <div className="h-80 animate-pulse rounded-xl bg-slate-200" />
        </div>
      </main>
    );
  }

  if (isError) {
    return (
      <main className="p-6 md:p-8">
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <h2 className="font-semibold text-red-800">
            Could not load analytics
          </h2>
          <p className="mt-1 text-sm text-red-600">
            Please check your connection and try again.
          </p>
          <button
            type="button"
            onClick={() => {
              refetchProjects();
              taskQueries.forEach((query) => query.refetch());
            }}
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-red-700 hover:underline"
          >
            <RefreshCw size={15} />
            Try again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="space-y-6 p-6 md:p-8">
      <div>
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
            <BarChart3 size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Analytics
            </h1>
            <p className="text-sm text-slate-500">
              Performance overview for {selectedWorkspace.name}.
            </p>
          </div>
        </div>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AnalyticsStatCard
          title="Total projects"
          value={workspaceProjects.length}
          description={`${activeProjects} active projects`}
          icon={FolderKanban}
          iconClassName="bg-indigo-100 text-indigo-600"
        />

        <AnalyticsStatCard
          title="Total tasks"
          value={tasks.length}
          description={`${tasks.length - completedTasks} tasks remaining`}
          icon={ListTodo}
          iconClassName="bg-blue-100 text-blue-600"
        />

        <AnalyticsStatCard
          title="Completed tasks"
          value={completedTasks}
          description={`${completionRate}% completion rate`}
          icon={CheckCircle2}
          iconClassName="bg-emerald-100 text-emerald-600"
        />

        <AnalyticsStatCard
          title="Overdue tasks"
          value={overdueTasks}
          description="Uncompleted tasks past their due date"
          icon={AlertTriangle}
          iconClassName="bg-red-100 text-red-600"
        />
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <TaskStatusChart data={statusData} />
        <TaskPriorityChart data={priorityData} />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-slate-900">
          Project overview
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Current project status in this workspace.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-sm text-slate-500">Total</p>
            <p className="mt-1 text-xl font-bold text-slate-900">
              {workspaceProjects.length}
            </p>
          </div>

          <div className="rounded-lg bg-blue-50 p-4">
            <p className="text-sm text-blue-600">Active</p>
            <p className="mt-1 text-xl font-bold text-blue-700">
              {activeProjects}
            </p>
          </div>

          <div className="rounded-lg bg-emerald-50 p-4">
            <p className="text-sm text-emerald-600">Completed</p>
            <p className="mt-1 text-xl font-bold text-emerald-700">
              {completedProjects}
            </p>
          </div>

          <div className="rounded-lg bg-amber-50 p-4">
            <p className="text-sm text-amber-600">On hold</p>
            <p className="mt-1 text-xl font-bold text-amber-700">
              {onHoldProjects}
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
