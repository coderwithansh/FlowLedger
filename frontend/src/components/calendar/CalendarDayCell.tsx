
"use client";

import type { Task } from "@/types/task.types";

interface CalendarDayCellProps {
  date: Date;
  currentMonth: boolean;
  selected: boolean;
  today: boolean;
  tasks: Task[];
  onSelect: (date: Date) => void;
}

const priorityStyles: Record<string, string> = {
  LOW: "bg-slate-100 text-slate-600",
  MEDIUM: "bg-blue-100 text-blue-700",
  HIGH: "bg-amber-100 text-amber-700",
  URGENT: "bg-red-100 text-red-700",
};

export default function CalendarDayCell({
  date,
  currentMonth,
  selected,
  today,
  tasks,
  onSelect,
}: CalendarDayCellProps) {
  return (
    <div
      className={`min-h-[76px] border-b border-r border-slate-100 p-1 sm:min-h-[90px] sm:p-1.5 ${
        currentMonth ? "bg-white" : "bg-slate-50/70"
      } ${selected ? "ring-2 ring-inset ring-indigo-500" : ""}`}
    >
      <button
        type="button"
        onClick={() => onSelect(date)}
        aria-label={`Select ${date.toDateString()}`}
        className={`mb-1 flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold transition ${
          today
            ? "bg-indigo-600 text-white"
            : selected
              ? "bg-indigo-100 text-indigo-700"
              : currentMonth
                ? "text-slate-700 hover:bg-slate-100"
                : "text-slate-400 hover:bg-slate-200"
        }`}
      >
        {date.getDate()}
      </button>

      <div className="space-y-0.5">
        {tasks.slice(0, 2).map((task) => (
          <div
            key={task.id}
            title={`${task.title} (${task.priority})`}
            className={`truncate rounded px-1 py-0.5 text-[9px] font-medium sm:text-[10px] ${
              priorityStyles[task.priority] ?? priorityStyles.MEDIUM
            } ${task.status === "DONE" ? "opacity-50 line-through" : ""}`}
          >
            {task.title}
          </div>
        ))}

        {tasks.length > 2 && (
          <p className="px-1 text-[9px] font-medium text-slate-500">
            +{tasks.length - 2} more
          </p>
        )}
      </div>
    </div>
  );
}
