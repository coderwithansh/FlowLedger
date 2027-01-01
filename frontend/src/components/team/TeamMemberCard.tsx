
"use client";

import { Mail, Shield, Trash2, UserRound } from "lucide-react";
import type {
  WorkspaceMember,
  WorkspaceRole,
} from "@/types/workspace.types";

interface TeamMemberCardProps {
  member: WorkspaceMember;
  onRoleChange: (memberId: string, role: WorkspaceRole) => void;
  onRemove: (memberId: string) => void;
  isUpdating: boolean;
  isRemoving: boolean;
}

const roleStyles: Record<WorkspaceRole, string> = {
  OWNER: "bg-purple-100 text-purple-700",
  ADMIN: "bg-blue-100 text-blue-700",
  MANAGER: "bg-amber-100 text-amber-700",
  MEMBER: "bg-slate-100 text-slate-700",
};

export default function TeamMemberCard({
  member,
  onRoleChange,
  onRemove,
  isUpdating,
  isRemoving,
}: TeamMemberCardProps) {
  const isOwner = member.role === "OWNER";

  const initials = member.user.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
            {member.user.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={member.user.avatar}
                alt={member.user.name}
                className="h-full w-full object-cover"
              />
            ) : (
              initials || <UserRound size={20} />
            )}
          </div>

          <div className="min-w-0">
            <h3 className="truncate font-semibold text-slate-900">
              {member.user.name}
            </h3>
            <p className="mt-1 flex items-center gap-1 truncate text-sm text-slate-500">
              <Mail size={13} />
              {member.user.email}
            </p>
          </div>
        </div>

        <span
          className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${roleStyles[member.role]}`}
        >
          {member.role}
        </span>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Shield size={16} />
            <span>Workspace role</span>
          </div>

          {!isOwner ? (
            <select
              value={member.role}
              disabled={isUpdating}
              onChange={(event) =>
                onRoleChange(
                  member.id,
                  event.target.value as WorkspaceRole
                )
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 outline-none focus:border-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label={`Change role for ${member.user.name}`}
            >
              <option value="MEMBER">Member</option>
              <option value="MANAGER">Manager</option>
              <option value="ADMIN">Admin</option>
            </select>
          ) : (
            <span className="text-sm font-medium text-purple-700">
              Workspace owner
            </span>
          )}
        </div>

        {!isOwner && (
          <button
            type="button"
            disabled={isRemoving}
            onClick={() => onRemove(member.id)}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 size={15} />
            {isRemoving ? "Removing..." : "Remove member"}
          </button>
        )}
      </div>
    </div>
  );
}
