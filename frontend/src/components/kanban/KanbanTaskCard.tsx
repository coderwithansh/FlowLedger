"use client";

import { CalendarDays, UserRound } from "lucide-react";
import type { DragEvent } from "react";

import type { Task } from "@/types/task.types";

interface KanbanTaskCardProps {
  task: Task;
  projectName: string;
  assigneeName: string;
  isUpdating: boolean;
  onDragStart: (event: DragEvent<HTMLDivElement>, task: Task) => void;
}

const priorityStyles = {
  LOW: "bg-slate-100 text-slate-600",
  MEDIUM: "bg-blue-50 text-blue-700",
  HIGH: "bg-orange-50 text-orange-700",
  URGENT: "bg-red-50 text-red-700",
};

function formatDate(date: string | null) {
  if (!date) return "No due date";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

export default function KanbanTaskCard({
  task,
  projectName,
  assigneeName,
  isUpdating,
  onDragStart,
}: KanbanTaskCardProps) {
  return (
    <div
      draggable={!isUpdating}
      onDragStart={(event) => onDragStart(event, task)}
      className={`rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-indigo-200 hover:shadow-md ${
        isUpdating
          ? "cursor-wait opacity-60"
          : "cursor-grab active:cursor-grabbing"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="break-words text-sm font-semibold text-slate-900">
          {task.title}
        </h3>

        <span
          className={`shrink-0 rounded-md px-2 py-1 text-[10px] font-semibold ${
            priorityStyles[task.priority]
          }`}
        >
          {task.priority}
        </span>
      </div>

      {task.description && (
        <p className="mt-2 line-clamp-3 text-xs leading-5 text-slate-500">
          {task.description}
        </p>
      )}

      <div className="mt-3">
        <span className="inline-block max-w-full truncate rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700">
          {projectName}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <span className="flex items-center gap-1 text-xs text-slate-500">
          <CalendarDays size={13} />
          {formatDate(task.dueDate)}
        </span>

        <span
          className="flex max-w-32 items-center gap-1 truncate text-xs text-slate-500"
          title={assigneeName}
        >
          <UserRound size={13} />
          {assigneeName}
        </span>
      </div>

      {isUpdating && (
        <p className="mt-2 text-xs font-medium text-indigo-600">
          Updating status...
        </p>
      )}
    </div>
  );
}