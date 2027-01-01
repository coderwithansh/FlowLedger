
"use client";

import { useState } from "react";
import { Search, X, UserPlus, UserRound, LoaderCircle } from "lucide-react";

import { useAvailableWorkspaceUsers } from "@/hooks/useWorkspaces";

import type {
  AddWorkspaceMemberRequest,
  WorkspaceRole,
} from "@/types/workspace.types";

interface AddTeamMemberModalProps {
  workspaceId: string;
  onClose: () => void;
  onSubmit: (data: AddWorkspaceMemberRequest) => Promise<void>;
  isSubmitting: boolean;
}

export default function AddTeamMemberModal({
  workspaceId,
  onClose,
  onSubmit,
  isSubmitting,
}: AddTeamMemberModalProps) {
  const [search, setSearch] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<WorkspaceRole>("MEMBER");
  const [error, setError] = useState("");

  const {
    data: availableUsers = [],
    isLoading,
    isError,
  } = useAvailableWorkspaceUsers(workspaceId, search.trim());

  const selectedUser = availableUsers.find(
    (user) => user.email === email
  );

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!email) {
      setError("Please select a registered user first.");
      return;
    }

    try {
      await onSubmit({
        email,
        role,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to add this member."
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
              <UserPlus size={20} />
            </div>

            <h2 className="text-xl font-bold text-slate-900">
              Add team member
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Search and select an existing FlowLedger user.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="member-search"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Search registered users
            </label>

            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                id="member-search"
                type="text"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setEmail("");
                  setError("");
                }}
                placeholder="Search by name or email..."
                className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                disabled={isSubmitting}
              />
            </div>

            <div className="mt-2 max-h-48 overflow-y-auto rounded-lg border border-slate-200">
              {isLoading ? (
                <div className="flex items-center justify-center gap-2 p-4 text-sm text-slate-500">
                  <LoaderCircle size={16} className="animate-spin" />
                  Searching users...
                </div>
              ) : isError ? (
                <p className="p-4 text-sm text-red-600">
                  Could not load registered users. Please try again.
                </p>
              ) : availableUsers.length === 0 ? (
                <p className="p-4 text-sm text-slate-500">
                  No available registered users found.
                </p>
              ) : (
                availableUsers.map((user) => {
                  const isSelected = email === user.email;

                  return (
                    <button
                      key={user.id}
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => {
                        setEmail(user.email);
                        setSearch(user.name);
                        setError("");
                      }}
                      className={`flex w-full items-center gap-3 border-b border-slate-100 px-3 py-3 text-left last:border-b-0 hover:bg-indigo-50 ${
                        isSelected ? "bg-indigo-50" : "bg-white"
                      }`}
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-100 text-indigo-600">
                        {user.avatar ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={user.avatar}
                            alt={user.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <UserRound size={18} />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {user.email}
                        </p>
                      </div>

                      {isSelected && (
                        <span className="text-xs font-semibold text-indigo-600">
                          Selected
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {email && (
            <div className="rounded-lg border border-indigo-100 bg-indigo-50 p-3">
              <p className="text-xs font-medium text-indigo-600">
                Selected email
              </p>
              <p className="mt-1 break-all text-sm font-semibold text-indigo-900">
                {email}
              </p>
              {selectedUser && (
                <p className="mt-1 text-xs text-indigo-700">
                  {selectedUser.name}
                </p>
              )}
            </div>
          )}

          <div>
            <label
              htmlFor="member-role"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Workspace role
            </label>

            <select
              id="member-role"
              value={role}
              onChange={(event) =>
                setRole(event.target.value as WorkspaceRole)
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
              disabled={isSubmitting}
            >
              <option value="MEMBER">Member</option>
              <option value="MANAGER">Manager</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting || !email}
              className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Adding..." : "Add member"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
