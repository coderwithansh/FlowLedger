
"use client";

import {
  CalendarDays,
  Pencil,
  Trash2,
  UserRound,
} from "lucide-react";

import type {
  Task,
  TaskStatus,
  TaskPriority,
} from "@/types/task.types";

import type { WorkspaceMember } from "@/types/workspace.types";

interface TaskCardProps {
  task: Task;
  projectName: string;
  members: WorkspaceMember[];
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onStatusChange: (task: Task, status: TaskStatus) => void;
  onPriorityChange: (task: Task, priority: TaskPriority) => void;
  onAssigneeChange: (task: Task, assigneeId: string | null) => void;
}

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

const statusLabels: Record<TaskStatus, string> = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  IN_REVIEW: "In Review",
  DONE: "Done",
};

function formatDate(date: string | null) {
  if (!date) return "No due date";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function TaskCard({
  task,
  projectName,
  members,
  onEdit,
  onDelete,
  onStatusChange,
  onPriorityChange,
  onAssigneeChange,
}: TaskCardProps) {
  const isOverdue =
    Boolean(task.dueDate) &&
    new Date(task.dueDate as string).getTime() <
      new Date(new Date().toDateString()).getTime() &&
    task.status !== "DONE";

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-indigo-200 hover:shadow-md">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="break-words text-sm font-semibold text-slate-900">
              {task.title}
            </h3>

            {isOverdue && (
              <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-600">
                OVERDUE
              </span>
            )}
          </div>

          <p className="mt-1 text-xs text-slate-500">
            {task.description || "No description added."}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span className="rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700">
              {projectName}
            </span>

            <span
              className={`rounded-md px-2 py-1 text-xs font-semibold ${priorityStyles[task.priority]}`}
            >
              {task.priority}
            </span>

            <span
              className={`rounded-md px-2 py-1 text-xs font-semibold ${statusStyles[task.status]}`}
            >
              {statusLabels[task.status]}
            </span>

            <span className={`flex items-center gap-1 text-xs ${
              isOverdue ? "text-red-600" : "text-slate-400"
            }`}>
              <CalendarDays size={13} />
              {formatDate(task.dueDate)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
          <select
            value={task.status}
            onChange={(event) =>
              onStatusChange(
                task,
                event.target.value as TaskStatus
              )
            }
            aria-label={`Status for ${task.title}`}
            className="max-w-36 rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs outline-none focus:border-indigo-500"
          >
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="IN_REVIEW">In Review</option>
            <option value="DONE">Done</option>
          </select>

          <select
            value={task.priority}
            onChange={(event) =>
              onPriorityChange(
                task,
                event.target.value as TaskPriority
              )
            }
            aria-label={`Priority for ${task.title}`}
            className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs outline-none focus:border-indigo-500"
          >
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </select>

          <select
            value={task.assigneeId ?? ""}
            onChange={(event) =>
              onAssigneeChange(
                task,
                event.target.value || null
              )
            }
            aria-label={`Assignee for ${task.title}`}
            className="max-w-40 rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs outline-none focus:border-indigo-500"
          >
            <option value="">Unassigned</option>
            {members.map((member) => (
              <option key={member.id} value={member.userId}>
                {member.user.name}
              </option>
            ))}
          </select>

          <button
            onClick={() => onEdit(task)}
            title="Edit task"
            aria-label={`Edit ${task.title}`}
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
          >
            <Pencil size={15} />
          </button>

          <button
            onClick={() => onDelete(task)}
            title="Delete task"
            aria-label={`Delete ${task.title}`}
            className="rounded-lg border border-slate-200 p-2 text-red-500 hover:bg-red-50"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
