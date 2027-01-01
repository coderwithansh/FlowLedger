import { Suspense } from "react";
import KanbanBoard from "@/components/kanban/KanbanBoard";

export default function KanbanPage() {
  return (
    <main className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Kanban Board
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Organize, track and manage your workspace tasks visually.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            Loading Kanban board...
          </div>
        }
      >
        <KanbanBoard />
      </Suspense>
    </main>
  );
}