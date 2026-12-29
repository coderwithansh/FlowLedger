
"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Mobile Sidebar Toggle */}
      <div className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b bg-white px-4 lg:hidden">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label="Toggle sidebar"
          className="rounded-lg p-2 hover:bg-slate-100"
        >
          {sidebarOpen ? <X size={23} /> : <Menu size={23} />}
        </button>

        <span className="text-lg font-bold text-indigo-600">
          TaskSphere
        </span>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Sidebar />
      </aside>

      {/* Main Content */}
      <main className="min-h-screen min-w-0 lg:ml-64">

        {/* Header visible on all screens */}
        <Header />

        <div className="p-4 sm:p-5 md:p-8">
          {children}
        </div>

      </main>
    </div>
  );
}
