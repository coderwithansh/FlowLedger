import {
  FolderKanban,
  CheckCircle2,
  Clock3,
  AlertCircle,
  Plus,
  ArrowRight,
} from "lucide-react";

import StatCard from "@/components/dashboard/StatCard";

const projects = [
  {
    name: "Website Redesign",
    description: "Redesign company website",
    progress: 75,
    status: "In Progress",
    color: "bg-indigo-600",
  },
  {
    name: "Mobile Application",
    description: "Build mobile application",
    progress: 45,
    status: "In Progress",
    color: "bg-violet-600",
  },
  {
    name: "Marketing Campaign",
    description: "Q1 marketing campaign",
    progress: 90,
    status: "Review",
    color: "bg-emerald-600",
  },
];

const activities = [
  "Alex created a new task",
  "Sarah completed UI Design",
  "John joined Website Redesign",
  "Michael updated project status",
];

export default function DashboardPage() {
  return (
    <div className="space-y-8">

      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Dashboard
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Welcome back! Here's what's happening with your projects.
          </p>
        </div>

        <button className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700">
          <Plus size={18} />
          Create Project
        </button>
      </div>

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Projects"
          value="12"
          change="12% from last month"
          icon={FolderKanban}
        />

        <StatCard
          title="Completed Tasks"
          value="128"
          change="8% from last month"
          icon={CheckCircle2}
        />

        <StatCard
          title="Pending Tasks"
          value="24"
          change="5% from last month"
          icon={Clock3}
        />

        <StatCard
          title="Overdue Tasks"
          value="05"
          change="Needs attention"
          icon={AlertCircle}
        />
      </div>

      {/* Projects */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Recent Projects
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Track your ongoing projects
            </p>
          </div>

          <button className="flex items-center gap-1 text-sm font-medium text-indigo-600">
            View all <ArrowRight size={16} />
          </button>
        </div>

        <div className="space-y-6">
          {projects.map((project) => (
            <div key={project.name}>
              <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row">
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">
                    {project.name}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {project.description}
                  </p>
                </div>

                <span className="h-fit w-fit rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                  {project.status}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${project.color}`}
                    style={{ width: `${project.progress}%` }}
                  />
                </div>

                <span className="text-xs font-semibold text-slate-600">
                  {project.progress}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Activities */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-semibold text-slate-900">
          Recent Activities
        </h2>

        <div className="mt-5 space-y-5">
          {activities.map((activity, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-sm font-semibold text-indigo-600">
                {activity.charAt(0)}
              </div>

              <div>
                <p className="text-sm text-slate-700">
                  {activity}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Sample activity
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}