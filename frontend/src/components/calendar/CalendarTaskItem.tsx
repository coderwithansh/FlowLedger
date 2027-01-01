
"use client";

import Link from "next/link";
import { CalendarClock, Circle, Flag } from "lucide-react";
import type { Task } from "@/types/task.types";

interface CalendarTaskItemProps {
  task: Task;
  projectName: string;
}

const statusStyles: Record<string, string> = {
  TODO: "bg-slate-100 text-slate-700",
  IN_PROGRESS: "bg-blue-100 text-blue-700",
  IN_REVIEW: "bg-amber-100 text-amber-700",
  DONE: "bg-emerald-100 text-emerald-700",
};

const priorityStyles: Record<string, string> = {
  LOW: "text-slate-500",
  MEDIUM: "text-blue-600",
  HIGH: "text-amber-600",
  URGENT: "text-red-600",
};

export default function CalendarTaskItem({
  task,
  projectName,
}: CalendarTaskItemProps) {
  const dueDate = task.dueDate
    ? new Date(`${task.dueDate.slice(0, 10)}T00:00:00`)
    : null;

  const formattedDate = dueDate
    ? dueDate.toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "No due date";

  return (
    <Link
      href={`/projects/${task.projectId}`}
      className="block rounded-xl border border-slate-200 bg-white p-4 transition hover:border-indigo-300 hover:shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3
            className={`truncate font-semibold text-slate-900 ${
              task.status === "DONE" ? "line-through opacity-60" : ""
            }`}
          >
            {task.title}
          </h3>
          <p className="mt-1 truncate text-xs text-slate-500">
            {projectName}
          </p>
        </div>

        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
            statusStyles[task.status] ?? statusStyles.TODO
          }`}
        >
          {task.status.replace("_", " ")}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
        <span className="flex items-center gap-1">
          <CalendarClock size={14} />
          {formattedDate}
        </span>

        <span
          className={`flex items-center gap-1 font-medium ${
            priorityStyles[task.priority] ?? priorityStyles.MEDIUM
          }`}
        >
          <Flag size={13} />
          {task.priority}
        </span>
      </div>
    </Link>
  );
}
