
"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";

import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import { useAuth } from "@/context/AuthContext";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isAuthPending = loading || !user;

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  return (
    <div className="relative min-h-screen bg-slate-50">
      <div
        className={isAuthPending ? "invisible pointer-events-none" : ""}
        aria-hidden={isAuthPending}
      >
        <div className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b bg-white px-4 lg:hidden">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle sidebar"
            className="rounded-lg p-2 hover:bg-slate-100"
          >
            {sidebarOpen ? <X size={23} /> : <Menu size={23} />}
          </button>

          <span className="text-lg font-bold text-indigo-600">
            FlowLedger
          </span>
        </div>

        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <aside
          className={`fixed inset-y-0 left-0 z-50 w-64 bg-white transition-transform duration-300 lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <Suspense
            fallback={<div className="h-screen w-64 bg-white" />}
          >
            <Sidebar />
          </Suspense>
        </aside>

        <main className="min-h-screen min-w-0 lg:ml-64">
          <Suspense
            fallback={<div className="min-h-[76px] bg-white" />}
          >
            <Header />
          </Suspense>

          <div className="p-4 sm:p-5 md:p-8">
            {children}
          </div>
        </main>
      </div>

      {isAuthPending && (
        <div className="fixed inset-0 z-[100] flex min-h-screen items-center justify-center bg-slate-50">
          <p className="text-sm font-medium text-slate-500">
            Loading FlowLedger...
          </p>
        </div>
      )}
    </div>
  );
}
