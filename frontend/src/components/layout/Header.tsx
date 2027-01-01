
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Bell,
  Search,
  ChevronDown,
  LogOut,
  Check,
} from "lucide-react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/context/AuthContext";
import {
  useNotifications,
  useUnreadCount,
  useMarkNotificationAsRead,
} from "@/hooks/useNotifications";

export default function Header() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const { data: unreadCount = 0 } = useUnreadCount();

  const {
    data: notificationData,
    isLoading: notificationsLoading,
    refetch,
  } = useNotifications(1, 5, false);

  const markAsRead = useMarkNotificationAsRead();
  const notifications = notificationData?.notifications ?? [];

  const handleLogout = () => {
    setProfileOpen(false);
    logout();
    router.replace("/login");
  };

  const toggleNotifications = () => {
    setNotificationsOpen((previous) => !previous);
    setProfileOpen(false);
  };

  const toggleProfile = () => {
    setProfileOpen((previous) => !previous);
    setNotificationsOpen(false);
  };

  const handleNotificationClick = async (
    id: string,
    isRead: boolean
  ) => {
    try {
      if (!isRead) {
        await markAsRead.mutateAsync(id);
      }

      setNotificationsOpen(false);
      router.push("/notifications");
    } catch {
      // Keep the dropdown open if marking as read fails.
    }
  };

  const initial = user?.name?.charAt(0).toUpperCase() || "U";

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="flex min-h-[76px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="min-w-0">
          <h2 className="truncate text-base font-semibold text-slate-900 sm:text-lg">
            Workspace Overview
          </h2>
          <p className="mt-1 hidden text-xs text-slate-500 sm:block">
            Manage your work in one place
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          <div className="hidden items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 md:flex">
            <Search size={17} className="text-slate-400" />
            <input
              placeholder="Search anything..."
              className="w-32 bg-transparent text-sm outline-none lg:w-44"
            />
          </div>

          {/* Notification dropdown */}
          <div className="relative">
            <button
              onClick={toggleNotifications}
              aria-label="Notifications"
              aria-expanded={notificationsOpen}
              className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            >
              <Bell size={20} />

              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 top-full z-50 mt-3 w-[min(350px,calc(100vw-24px))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Notifications
                    </h3>
                    <p className="text-xs text-slate-500">
                      {unreadCount} unread
                    </p>
                  </div>

                  <Link
                    href="/notifications"
                    onClick={() => setNotificationsOpen(false)}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    View all
                  </Link>
                </div>

                <div className="max-h-80 overflow-y-auto">
                  {notificationsLoading ? (
                    <p className="px-4 py-8 text-center text-sm text-slate-500">
                      Loading notifications...
                    </p>
                  ) : notifications.length === 0 ? (
                    <p className="px-4 py-8 text-center text-sm text-slate-500">
                      No notifications yet.
                    </p>
                  ) : (
                    notifications.map((notification) => (
                      <button
                        key={notification.id}
                        onClick={() =>
                          handleNotificationClick(
                            notification.id,
                            notification.isRead
                          )
                        }
                        disabled={markAsRead.isPending}
                        className={`flex w-full gap-3 border-b border-slate-100 px-4 py-3 text-left hover:bg-slate-50 disabled:opacity-60 ${
                          notification.isRead
                            ? "bg-white"
                            : "bg-indigo-50/50"
                        }`}
                      >
                        <span
                          className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                            notification.isRead
                              ? "bg-slate-300"
                              : "bg-indigo-500"
                          }`}
                        />

                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold text-slate-800">
                            {notification.title}
                          </span>

                          <span className="mt-1 block text-xs text-slate-500">
                            {notification.message}
                          </span>

                          <span className="mt-1 block text-[11px] text-slate-400">
                            {new Date(
                              notification.createdAt
                            ).toLocaleString()}
                          </span>
                        </span>

                        {!notification.isRead && (
                          <Check
                            size={16}
                            className="shrink-0 text-indigo-600"
                          />
                        )}
                      </button>
                    ))
                  )}
                </div>

                <Link
                  href="/notifications"
                  onClick={() => setNotificationsOpen(false)}
                  className="block border-t border-slate-100 px-4 py-3 text-center text-sm font-semibold text-indigo-600 hover:bg-slate-50"
                >
                  Open notification center
                </Link>

                <button
                  onClick={() => refetch()}
                  className="w-full border-t border-slate-100 px-4 py-2 text-xs text-slate-500 hover:bg-slate-50"
                >
                  Refresh notifications
                </button>
              </div>
            )}
          </div>

          {/* Profile menu */}
          <div className="relative">
            <button
              onClick={toggleProfile}
              aria-expanded={profileOpen}
              aria-label="Open profile menu"
              className="flex items-center gap-2 rounded-lg p-1 hover:bg-slate-50"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700">
                {initial}
              </div>

              <div className="hidden text-left sm:block">
                <p className="max-w-32 truncate text-sm font-semibold text-slate-800">
                  {user?.name || "User"}
                </p>
                <p className="max-w-40 truncate text-xs text-slate-500">
                  {user?.email || ""}
                </p>
              </div>

              <ChevronDown
                size={16}
                className="hidden text-slate-400 sm:block"
              />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-full z-50 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                <div className="border-b border-slate-100 px-3 py-2 sm:hidden">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {user?.name}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {user?.email}
                  </p>
                </div>

                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile search */}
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
