
"use client";

import { Bell, Search, ChevronDown } from "lucide-react";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="flex min-h-[76px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">

        {/* Page Title */}
        <div className="min-w-0">
          <h2 className="truncate text-base font-semibold text-slate-900 sm:text-lg">
            Workspace Overview
          </h2>
          <p className="mt-1 hidden text-xs text-slate-500 sm:block">
            Manage your work in one place
          </p>
        </div>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-4">

          {/* Desktop Search */}
          <div className="hidden items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 md:flex">
            <Search size={17} className="text-slate-400" />
            <input
              placeholder="Search anything..."
              className="w-32 bg-transparent text-sm outline-none lg:w-44"
            />
          </div>

          {/* Notifications */}
          <button
            aria-label="Notifications"
            className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          >
            <Bell size={20} />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
          </button>

          {/* Profile */}
          <button className="flex items-center gap-2 rounded-lg p-1 hover:bg-slate-50">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700">
              A
            </div>

            <div className="hidden text-left sm:block">
              <p className="text-sm font-semibold text-slate-800">
                Admin User
              </p>
              <p className="text-xs text-slate-500">
                Workspace Owner
              </p>
            </div>

            <ChevronDown size={16} className="hidden text-slate-400 sm:block" />
          </button>
        </div>
      </div>

      {/* Mobile Search */}
      <div className="border-t border-slate-100 px-4 py-3 md:hidden">
        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
          <Search size={17} className="shrink-0 text-slate-400" />
          <input
            placeholder="Search anything..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
      </div>
    </header>
  );
}
