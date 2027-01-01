
"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Columns3,
  Users,
  CalendarDays,
  Settings,
  ChartNoAxesCombined,
  CircleHelp,
  Zap,
  Bell,
  ChevronDown,
} from "lucide-react";

import { useWorkspaces } from "@/hooks/useWorkspaces";
import { useWorkspaceStore } from "@/store/workspace.store";

const menuItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Projects", href: "/projects", icon: FolderKanban },
  { name: "My Tasks", href: "/tasks", icon: CheckSquare },
  { name: "Kanban Board", href: "/kanban", icon: Columns3 },
  { name: "Team Members", href: "/team", icon: Users },
  { name: "Calendar", href: "/calendar", icon: CalendarDays },
  { name: "Analytics", href: "/analytics", icon: ChartNoAxesCombined },
  { name: "Notifications", href: "/notifications", icon: Bell },
];

export default function Sidebar() {
  const pathname = usePathname();

  const {
    data: workspaces = [],
    isLoading,
    isError,
  } = useWorkspaces();

  const selectedWorkspace = useWorkspaceStore(
    (state) => state.selectedWorkspace
  );

  const setSelectedWorkspace = useWorkspaceStore(
    (state) => state.setSelectedWorkspace
  );

  useEffect(() => {
    if (workspaces.length === 0) {
      if (selectedWorkspace) {
        setSelectedWorkspace(null);
      }
      return;
    }

    const currentWorkspace = workspaces.find(
      (workspace) => workspace.id === selectedWorkspace?.id
    );

    if (!currentWorkspace) {
      setSelectedWorkspace(workspaces[0]);
    } else if (currentWorkspace !== selectedWorkspace) {
      setSelectedWorkspace(currentWorkspace);
    }
  }, [workspaces, selectedWorkspace, setSelectedWorkspace]);

  return (
    <aside className="relative flex h-screen w-[250px] shrink-0 flex-col overflow-y-auto border-r border-slate-200 bg-white px-5 py-6">
      <Link href="/dashboard" className="mb-8 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
          <Zap size={23} />
        </div>

        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            FlowLedger
          </h1>
          <p className="text-xs text-slate-500">
            Project Management
          </p>
        </div>
      </Link>

      {/* Workspace selector */}
      <div className="mb-7">
        <label
          htmlFor="workspace-selector"
          className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400"
        >
          Current Workspace
        </label>

        <div className="relative">
          <select
            id="workspace-selector"
            value={selectedWorkspace?.id ?? ""}
            disabled={isLoading || workspaces.length === 0}
            onChange={(event) => {
              const workspace = workspaces.find(
                (item) => item.id === event.target.value
              );

              if (workspace) {
                setSelectedWorkspace(workspace);
              }
            }}
            className="w-full appearance-none rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-3 pr-9 text-sm font-medium text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:opacity-60"
          >
            {isLoading && (
              <option value="">Loading workspaces...</option>
            )}

            {!isLoading && workspaces.length === 0 && (
              <option value="">
                {isError ? "Unable to load workspaces" : "No workspaces"}
              </option>
            )}

            {workspaces.map((workspace) => (
              <option key={workspace.id} value={workspace.id}>
                {workspace.name}
              </option>
            ))}
          </select>

          <ChevronDown
            size={16}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
        </div>
      </div>

      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Workspace
      </p>

      <nav className="flex flex-col gap-1">
        {menuItems.map((item) => {
          const Icon = item.icon;

          const active =
            pathname === item.href ||
            pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                active
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Icon size={19} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-2 pt-8">
        <Link
          href="/settings"
          className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-600 hover:bg-slate-50"
        >
          <Settings size={19} />
          Settings
        </Link>

        <div className="rounded-xl bg-indigo-50 p-4">
          <CircleHelp className="mb-2 text-indigo-600" size={22} />

          <h3 className="text-sm font-semibold text-slate-900">
            Need help?
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Contact our support team.
          </p>
        </div>
      </div>
    </aside>
  );
}
