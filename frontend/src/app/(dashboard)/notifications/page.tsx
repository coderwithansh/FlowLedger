
"use client";

import { useState } from "react";
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  RefreshCw,
} from "lucide-react";

import {
  useNotifications,
  useUnreadCount,
  useMarkNotificationAsRead,
  useMarkAllNotificationsAsRead,
  useDeleteNotification,
} from "@/hooks/useNotifications";

export default function NotificationsPage() {
  const [page, setPage] = useState(1);
  const [unreadOnly, setUnreadOnly] = useState(false);

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useNotifications(page, 10, unreadOnly);

  const { data: unreadCount = 0 } = useUnreadCount();

  const markAsRead = useMarkNotificationAsRead();
  const markAllAsRead = useMarkAllNotificationsAsRead();
  const deleteNotification = useDeleteNotification();

  const notifications = data?.notifications ?? [];
  const pagination = data?.pagination;

  const handleFilterChange = (unread: boolean) => {
    setUnreadOnly(unread);
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Stay updated with your workspace activities.
          </p>
        </div>

        <button
          onClick={() => markAllAsRead.mutate()}
          disabled={
            unreadCount === 0 || markAllAsRead.isPending
          }
          className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CheckCheck size={17} />
          {markAllAsRead.isPending
            ? "Marking..."
            : "Mark all as read"}
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-indigo-50 p-3 text-indigo-600">
              <Bell size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">
                Unread notifications
              </p>
              <p className="text-2xl font-bold text-slate-900">
                {unreadCount}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-emerald-50 p-3 text-emerald-600">
              <Check size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">
                Notifications shown
              </p>
              <p className="text-2xl font-bold text-slate-900">
                {pagination?.total ?? 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            onClick={() => handleFilterChange(false)}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              !unreadOnly
                ? "bg-indigo-600 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            All
          </button>

          <button
            onClick={() => handleFilterChange(true)}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              unreadOnly
                ? "bg-indigo-600 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            Unread
          </button>
        </div>

        <button
          onClick={() => refetch()}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {/* Notification list */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {isLoading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading notifications...
          </div>
        ) : isError ? (
          <div className="p-10 text-center">
            <p className="text-sm text-red-600">
              Unable to load notifications.
            </p>
            <button
              onClick={() => refetch()}
              className="mt-3 text-sm font-semibold text-indigo-600"
            >
              Try again
            </button>
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center p-12 text-center">
            <div className="rounded-full bg-slate-100 p-4 text-slate-400">
              <Bell size={28} />
            </div>
            <h3 className="mt-4 font-semibold text-slate-800">
              No notifications found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {unreadOnly
                ? "You have no unread notifications."
                : "Your notifications will appear here."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5 ${
                  notification.isRead
                    ? "bg-white"
                    : "bg-indigo-50/40"
                }`}
              >
                <div className="flex min-w-0 gap-3">
                  <div className="mt-1 h-9 w-9 shrink-0 rounded-full bg-indigo-100 p-2 text-indigo-600">
                    <Bell size={20} />
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">
                        {notification.title}
                      </h3>

                      {!notification.isRead && (
                        <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                          NEW
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-sm text-slate-600">
                      {notification.message}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      {new Date(
                        notification.createdAt
                      ).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2 pl-12 sm:pl-0">
                  {!notification.isRead && (
                    <button
                      onClick={() =>
                        markAsRead.mutate(notification.id)
                      }
                      disabled={markAsRead.isPending}
                      title="Mark as read"
                      aria-label="Mark as read"
                      className="rounded-lg border border-slate-200 p-2 text-indigo-600 hover:bg-indigo-50 disabled:opacity-50"
                    >
                      <Check size={17} />
                    </button>
                  )}

                  <button
                    onClick={() => {
                      if (
                        window.confirm(
                          "Delete this notification?"
                        )
                      ) {
                        deleteNotification.mutate(
                          notification.id
                        );
                      }
                    }}
                    disabled={deleteNotification.isPending}
                    title="Delete notification"
                    aria-label="Delete notification"
                    className="rounded-lg border border-slate-200 p-2 text-red-500 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-slate-500">
            Page {pagination.page} of {pagination.totalPages}
          </p>

          <div className="flex gap-2">
            <button
              onClick={() =>
                setPage((current) => Math.max(1, current - 1))
              }
              disabled={page <= 1}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-white disabled:opacity-40"
            >
              Previous
            </button>

            <button
              onClick={() =>
                setPage((current) =>
                  Math.min(
                    pagination.totalPages,
                    current + 1
                  )
                )
              }
              disabled={page >= pagination.totalPages}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-white disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
