
"use client";

import { useMemo, useState } from "react";
import { Search, UserPlus, Users, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import TeamMemberCard from "@/components/team/TeamMemberCard";
import AddTeamMemberModal from "@/components/team/AddTeamMemberModal";
import TeamStats from "@/components/team/TeamStats";

import { useWorkspaceStore } from "@/store/workspace.store";
import {
  useWorkspaceMembers,
  useAddWorkspaceMember,
  useUpdateWorkspaceMember,
  useRemoveWorkspaceMember,
} from "@/hooks/useWorkspaces";

import type {
  AddWorkspaceMemberRequest,
  WorkspaceMember,
  WorkspaceRole,
} from "@/types/workspace.types";

export default function TeamPage() {
  const { selectedWorkspace } = useWorkspaceStore();
  const workspaceId = selectedWorkspace?.id ?? "";

  const currentRole = selectedWorkspace?.role;

  // Only OWNER and ADMIN can manage workspace members.
  const canManageMembers =
    currentRole === "OWNER" || currentRole === "ADMIN";

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [showAddModal, setShowAddModal] = useState(false);

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useWorkspaceMembers(workspaceId);

  const addMember = useAddWorkspaceMember();
  const updateMember = useUpdateWorkspaceMember();
  const removeMember = useRemoveWorkspaceMember();

  const members: WorkspaceMember[] = data ?? [];

  const filteredMembers = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return members.filter((member) => {
      const matchesSearch =
        member.user.name.toLowerCase().includes(normalizedSearch) ||
        member.user.email.toLowerCase().includes(normalizedSearch);

      const matchesRole =
        roleFilter === "ALL" || member.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [members, search, roleFilter]);

  const handleAddMember = async (formData: AddWorkspaceMemberRequest) => {
    if (!workspaceId || !canManageMembers) return;

    try {
      await addMember.mutateAsync({
        workspaceId,
        data: formData,
      });

      toast.success("Team member added successfully.");
      setShowAddModal(false);
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to add team member.";

      toast.error(message);
      throw error;
    }
  };

  const handleRoleChange = async (
    memberId: string,
    role: WorkspaceRole
  ) => {
    if (!workspaceId || !canManageMembers) return;

    try {
      await updateMember.mutateAsync({
        workspaceId,
        memberId,
        data: { role },
      });

      toast.success("Member role updated.");
    } catch {
      toast.error("Unable to update member role. Check your permissions.");
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!workspaceId || !canManageMembers) return;

    const confirmed = window.confirm(
      "Are you sure you want to remove this member from the workspace?"
    );

    if (!confirmed) return;

    try {
      await removeMember.mutateAsync({
        workspaceId,
        memberId,
      });

      toast.success("Team member removed.");
    } catch {
      toast.error("Unable to remove member. Check your permissions.");
    }
  };

  if (!selectedWorkspace) {
    return (
      <main className="p-6 md:p-8">
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-6">
          <h2 className="font-semibold text-amber-900">
            No workspace selected
          </h2>
          <p className="mt-1 text-sm text-amber-700">
            Select a workspace from the sidebar to view its team members.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="space-y-6 p-6 md:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Team Members
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage people and permissions in {selectedWorkspace.name}.
          </p>
        </div>

        {canManageMembers && (
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <UserPlus size={17} />
            Add member
          </button>
        )}
      </div>

      {!canManageMembers && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
          You can view workspace members, but only the Owner or Admin can
          manage team membership.
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <p className="font-medium text-red-700">
            Could not load workspace members.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-3 flex items-center gap-2 text-sm font-semibold text-red-700 hover:underline"
          >
            <RefreshCw size={15} />
            Try again
          </button>
        </div>
      ) : (
        <>
          <TeamStats members={members} />

          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-3 md:flex-row">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by name or email..."
                  className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <select
                value={roleFilter}
                onChange={(event) => setRoleFilter(event.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-500"
                aria-label="Filter members by role"
              >
                <option value="ALL">All roles</option>
                <option value="OWNER">Owner</option>
                <option value="ADMIN">Admin</option>
                <option value="MANAGER">Manager</option>
                <option value="MEMBER">Member</option>
              </select>
            </div>
          </section>

          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-semibold text-slate-900">
              <Users size={18} />
              Workspace members
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                {filteredMembers.length}
              </span>
            </h2>
          </div>

          {filteredMembers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <Users className="mx-auto text-slate-400" size={32} />
              <h3 className="mt-3 font-semibold text-slate-800">
                No members found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Try changing your search or role filter.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {filteredMembers.map((member) => (
                <TeamMemberCard
                  key={member.id}
                  member={member}
                  onRoleChange={handleRoleChange}
                  onRemove={handleRemoveMember}
                  isUpdating={updateMember.isPending}
                  isRemoving={removeMember.isPending}
                />
              ))}
            </div>
          )}
        </>
      )}

      {showAddModal && canManageMembers && (
        <AddTeamMemberModal
          workspaceId={workspaceId}
          onClose={() => setShowAddModal(false)}
          onSubmit={handleAddMember}
          isSubmitting={addMember.isPending}
        />
      )}
    </main>
  );
}
