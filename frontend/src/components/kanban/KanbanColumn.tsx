"use client";

import type { DragEvent, ReactNode } from "react";

import type { Task, TaskStatus } from "@/types/task.types";

interface KanbanColumnProps {
  status: TaskStatus;
  title: string;
  tasks: Task[];
  children: ReactNode;
  onDrop: (
    event: DragEvent<HTMLDivElement>,
    status: TaskStatus
  ) => void;
}

const columnStyles: Record<TaskStatus, string> = {
  TODO: "bg-slate-100",
  IN_PROGRESS: "bg-blue-50",
  IN_REVIEW: "bg-amber-50",
  DONE: "bg-emerald-50",
};

const countStyles: Record<TaskStatus, string> = {
  TODO: "bg-slate-200 text-slate-700",
  IN_PROGRESS: "bg-blue-100 text-blue-700",
  IN_REVIEW: "bg-amber-100 text-amber-700",
  DONE: "bg-emerald-100 text-emerald-700",
};

export default function KanbanColumn({
  status,
  title,
  tasks,
  children,
  onDrop,
}: KanbanColumnProps) {
  return (
    <div
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => onDrop(event, status)}
      className={`flex min-h-[420px] min-w-[270px] flex-1 flex-col rounded-xl p-3 ${columnStyles[status]}`}
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-800">
          {title}
        </h2>

        <span
          className={`rounded-full px-2.5 py-1 text-xs font-bold ${countStyles[status]}`}
        >
          {tasks.length}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3">
        {tasks.length === 0 ? (
          <div className="flex min-h-32 flex-1 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white/50">
            <p className="text-xs text-slate-400">
              Drop tasks here
            </p>
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  );
}