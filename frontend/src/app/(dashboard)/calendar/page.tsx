
"use client";

import { useEffect, useMemo, useState } from "react";
import { RefreshCw, CalendarDays } from "lucide-react";
import { useQueries } from "@tanstack/react-query";

import CalendarToolbar from "@/components/calendar/CalendarToolbar";
import CalendarDayCell from "@/components/calendar/CalendarDayCell";
import CalendarTaskItem from "@/components/calendar/CalendarTaskItem";

import { useProjects } from "@/hooks/useProjects";
import { useWorkspaceStore } from "@/store/workspace.store";
import taskService from "@/services/task.service";

import type { Task } from "@/types/task.types";

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function getDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function CalendarPage() {
  const { selectedWorkspace } = useWorkspaceStore();
  const { data: projects = [] } = useProjects();

  const [today, setToday] = useState<Date | null>(null);
  const [visibleMonth, setVisibleMonth] = useState<Date | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  useEffect(() => {
    const currentDate = new Date();

    setToday(currentDate);
    setVisibleMonth(
      new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        1
      )
    );
    setSelectedDate(currentDate);
  }, []);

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

  const tasks = useMemo(
    () => taskQueries.flatMap((query) => query.data ?? []),
    [taskQueries]
  );

  const projectNames = useMemo(
    () =>
      new Map(
        workspaceProjects.map((project) => [project.id, project.name])
      ),
    [workspaceProjects]
  );

  const days = useMemo(() => {
    if (!visibleMonth) return [];

    const firstDay = new Date(
      visibleMonth.getFullYear(),
      visibleMonth.getMonth(),
      1
    );

    const mondayOffset = (firstDay.getDay() + 6) % 7;

    const gridStart = new Date(
      firstDay.getFullYear(),
      firstDay.getMonth(),
      1 - mondayOffset
    );

    return Array.from({ length: 42 }, (_, index) => {
      return new Date(
        gridStart.getFullYear(),
        gridStart.getMonth(),
        gridStart.getDate() + index
      );
    });
  }, [visibleMonth]);

  const tasksByDate = useMemo(() => {
    const grouped = new Map<string, Task[]>();

    tasks.forEach((task) => {
      if (!task.dueDate) return;

      const key = task.dueDate.slice(0, 10);
      const existing = grouped.get(key) ?? [];

      grouped.set(key, [...existing, task]);
    });

    return grouped;
  }, [tasks]);

  const selectedDateKey = selectedDate
    ? getDateKey(selectedDate)
    : null;

  const todayKey = today ? getDateKey(today) : null;

  const selectedDayTasks = selectedDateKey
    ? tasksByDate.get(selectedDateKey) ?? []
    : [];

  const isLoading = taskQueries.some((query) => query.isLoading);
  const isError = taskQueries.some((query) => query.isError);

  const goToPreviousMonth = () => {
    setVisibleMonth((current) => {
      if (!current) return current;

      return new Date(
        current.getFullYear(),
        current.getMonth() - 1,
        1
      );
    });
  };

  const goToNextMonth = () => {
    setVisibleMonth((current) => {
      if (!current) return current;

      return new Date(
        current.getFullYear(),
        current.getMonth() + 1,
        1
      );
    });
  };

  const goToToday = () => {
    const currentDate = new Date();

    setToday(currentDate);
    setVisibleMonth(
      new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        1
      )
    );
    setSelectedDate(currentDate);
  };

  if (!selectedWorkspace) {
    return (
      <main className="p-6 md:p-8">
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-6">
          <h2 className="font-semibold text-amber-900">
            No workspace selected
          </h2>
          <p className="mt-1 text-sm text-amber-700">
            Select a workspace from the sidebar to view its task calendar.
          </p>
        </div>
      </main>
    );
  }

  if (!visibleMonth || !selectedDate || !today) {
    return (
      <main className="space-y-6 p-6 md:p-8">
        <div className="h-12 w-64 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-96 animate-pulse rounded-xl bg-slate-200" />
      </main>
    );
  }

  return (
    <main className="space-y-6 p-6 md:p-8">
      <CalendarToolbar
        month={visibleMonth}
        onPrevious={goToPreviousMonth}
        onNext={goToNextMonth}
        onToday={goToToday}
      />

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50">
          {WEEK_DAYS.map((day) => (
            <div
              key={day}
              className="py-2 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-500"
            >
              {day}
            </div>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-7 gap-px bg-slate-100 p-px">
            {Array.from({ length: 42 }, (_, index) => (
              <div
                key={index}
                className="min-h-16 animate-pulse bg-white sm:min-h-20"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="p-8 text-center">
            <p className="font-medium text-red-600">
              Could not load calendar tasks.
            </p>
            <button
              type="button"
              onClick={() => taskQueries.forEach((query) => query.refetch())}
              className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:underline"
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-7">
            {days.map((date) => {
              const key = getDateKey(date);
              const dayTasks = tasksByDate.get(key) ?? [];

              return (
                <CalendarDayCell
                  key={key}
                  date={date}
                  currentMonth={
                    date.getMonth() === visibleMonth.getMonth() &&
                    date.getFullYear() === visibleMonth.getFullYear()
                  }
                  selected={key === selectedDateKey}
                  today={key === todayKey}
                  tasks={dayTasks}
                  onSelect={setSelectedDate}
                />
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Tasks for{" "}
              {selectedDate.toLocaleDateString("en-US", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {selectedDayTasks.length} task
              {selectedDayTasks.length === 1 ? "" : "s"} due on this date
            </p>
          </div>
        </div>

        {selectedDayTasks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
            <CalendarDays
              size={20}
              className="mx-auto text-slate-400"
            />
            <h3 className="mt-3 font-semibold text-slate-800">
              No tasks due
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              There are no tasks scheduled for this date.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {selectedDayTasks.map((task) => (
              <CalendarTaskItem
                key={task.id}
                task={task}
                projectName={
                  projectNames.get(task.projectId) ?? "Unknown project"
                }
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
