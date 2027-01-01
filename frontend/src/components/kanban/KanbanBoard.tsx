"use client";

import { useMemo, useState } from "react";
import { useQueries } from "@tanstack/react-query";
import type { DragEvent } from "react";
import { Columns3, RefreshCw } from "lucide-react";

import { useProjects } from "@/hooks/useProjects";
import { useUpdateTask } from "@/hooks/useTasks";
import { useWorkspaceMembers } from "@/hooks/useWorkspaces";

import { useWorkspaceStore } from "@/store/workspace.store";
import taskService from "@/services/task.service";

import KanbanColumn from "@/components/kanban/KanbanColumn";
import KanbanTaskCard from "@/components/kanban/KanbanTaskCard";

import type { Task, TaskStatus } from "@/types/task.types";

const columns: { status: TaskStatus; title: string }[] = [
  { status: "TODO", title: "To Do" },
  { status: "IN_PROGRESS", title: "In Progress" },
  { status: "IN_REVIEW", title: "In Review" },
  { status: "DONE", title: "Done" },
];

export default function KanbanBoard() {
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

  const { data: members = [] } = useWorkspaceMembers(
    selectedWorkspace?.id ?? ""
  );

  const updateTask = useUpdateTask();

  const [projectFilter, setProjectFilter] = useState("ALL");
  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(
    null
  );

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

  const filteredTasks = useMemo(
    () =>
      projectFilter === "ALL"
        ? tasks
        : tasks.filter((task) => task.projectId === projectFilter),
    [tasks, projectFilter]
  );

  const loading =
    projectsLoading ||
    taskQueries.some((query) => query.isLoading);

  const hasError = taskQueries.some((query) => query.isError);

  const getAssigneeName = (task: Task) => {
    if (!task.assigneeId) return "Unassigned";

    const member = members.find(
      (item) => item.userId === task.assigneeId
    );

    return member?.user.name ?? "Unknown member";
  };

  const handleDragStart = (
    event: DragEvent<HTMLDivElement>,
    task: Task
  ) => {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", task.id);
  };

  const handleDrop = async (
    event: DragEvent<HTMLDivElement>,
    newStatus: TaskStatus
  ) => {
    event.preventDefault();

    const taskId = event.dataTransfer.getData("text/plain");

    const task = tasks.find((item) => item.id === taskId);

    if (!task || task.status === newStatus || updatingTaskId) {
      return;
    }

    setUpdatingTaskId(task.id);

    try {
      await updateTask.mutateAsync({
        id: task.id,
        data: { status: newStatus },
      });
    } catch {
      window.alert("Unable to move task. Please try again.");
    } finally {
      setUpdatingTaskId(null);
    }
  };

  if (!selectedWorkspace) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <Columns3 className="mx-auto text-slate-400" size={36} />

        <h2 className="mt-4 font-semibold text-slate-900">
          Select a workspace
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Select a workspace to view its Kanban board.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Project Board
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Drag and drop tasks to update their status.
          </p>
        </div>

        <select
          value={projectFilter}
          onChange={(event) => setProjectFilter(event.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-500"
          aria-label="Filter tasks by project"
        >
          <option value="ALL">All Projects</option>

          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          Loading Kanban board...
        </div>
      ) : hasError ? (
        <div className="rounded-xl border border-red-200 bg-white p-10 text-center">
          <p className="text-sm text-red-600">
            Unable to load some project tasks.
          </p>

          <button
            onClick={() =>
              taskQueries.forEach((query) => query.refetch())
            }
            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600"
          >
            <RefreshCw size={14} />
            Try again
          </button>
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <p className="font-semibold text-slate-800">
            No projects available
          </p>

          <p className="mt-1 text-sm text-slate-500">
            Create a project before using the Kanban board.
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-3 text-xs text-slate-500">
            <span>
              Total tasks:{" "}
              <strong className="text-slate-900">
                {filteredTasks.length}
              </strong>
            </span>

            <span>
              Completed:{" "}
              <strong className="text-emerald-600">
                {
                  filteredTasks.filter(
                    (task) => task.status === "DONE"
                  ).length
                }
              </strong>
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-4 lg:grid-cols-2">
            {columns.map((column) => {
              const columnTasks = filteredTasks.filter(
                (task) => task.status === column.status
              );

              return (
                <KanbanColumn
                  key={column.status}
                  status={column.status}
                  title={column.title}
                  tasks={columnTasks}
                  onDrop={handleDrop}
                >
                  {columnTasks.map((task) => (
                    <KanbanTaskCard
                      key={task.id}
                      task={task}
                      projectName={
                        projectNames.get(task.projectId) ??
                        "Unknown Project"
                      }
                      assigneeName={getAssigneeName(task)}
                      isUpdating={updatingTaskId === task.id}
                      onDragStart={handleDragStart}
                    />
                  ))}
                </KanbanColumn>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}