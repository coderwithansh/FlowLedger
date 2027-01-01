
"use client";

import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";

interface CalendarToolbarProps {
  month: Date;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
}

export default function CalendarToolbar({
  month,
  onPrevious,
  onNext,
  onToday,
}: CalendarToolbarProps) {
  const monthLabel = month.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
          <CalendarDays size={22} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Calendar</h1>
          <p className="text-sm text-slate-500">
            View your tasks and upcoming deadlines.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToday}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Today
        </button>

        <button
          type="button"
          onClick={onPrevious}
          aria-label="Previous month"
          className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50"
        >
          <ChevronLeft size={19} />
        </button>

        <h2 className="min-w-36 text-center text-base font-semibold text-slate-900">
          {monthLabel}
        </h2>

        <button
          type="button"
          onClick={onNext}
          aria-label="Next month"
          className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50"
        >
          <ChevronRight size={19} />
        </button>
      </div>
    </div>
  );
}
