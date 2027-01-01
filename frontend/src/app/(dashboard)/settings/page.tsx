
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import {
  User,
  Mail,
  Lock,
  ShieldCheck,
  Save,
  Loader2,
  UserRound,
  Building2,
  Pencil,
  Trash2,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import authService from "@/services/auth.service";

import {
  useUpdateWorkspace,
  useDeleteWorkspace,
  useWorkspaceMembers,
} from "@/hooks/useWorkspaces";

import { useWorkspaceStore } from "@/store/workspace.store";

function getErrorMessage(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error
  ) {
    const response = (
      error as {
        response?: {
          data?: {
            message?: string;
          };
        };
      }
    ).response;

    return (
      response?.data?.message ||
      "Something went wrong. Please try again."
    );
  }

  return "Something went wrong. Please try again.";
}

export default function SettingsPage() {
  const { user, loading, refreshUser } = useAuth();
  const router = useRouter();

  // Workspace state
  const selectedWorkspace = useWorkspaceStore(
    (state) => state.selectedWorkspace
  );

  const setSelectedWorkspace = useWorkspaceStore(
    (state) => state.setSelectedWorkspace
  );

  const workspaceId = selectedWorkspace?.id ?? "";

  const updateWorkspace = useUpdateWorkspace();
  const deleteWorkspace = useDeleteWorkspace();

  const { data: workspaceMembers = [] } =
    useWorkspaceMembers(workspaceId);

  const [workspaceName, setWorkspaceName] = useState(
    selectedWorkspace?.name ?? ""
  );

  const [workspaceMessage, setWorkspaceMessage] = useState("");
  const [workspaceError, setWorkspaceError] = useState("");

  const canManageWorkspace =
    selectedWorkspace?.role === "OWNER";

  // Profile state
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("");

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Loading states
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Messages
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");

  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Initialize profile information
  useEffect(() => {
    if (user) {
      setName(user.name);
      setAvatar(user.avatar || "");
    }
  }, [user]);

  // Synchronize selected workspace
  useEffect(() => {
    setWorkspaceName(selectedWorkspace?.name ?? "");
    setWorkspaceMessage("");
    setWorkspaceError("");
  }, [selectedWorkspace]);

  // Update profile
  const handleProfileUpdate = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setProfileMessage("");
    setProfileError("");

    if (name.trim().length < 2) {
      setProfileError(
        "Name must contain at least 2 characters."
      );
      return;
    }

    if (avatar.trim()) {
      try {
        new URL(avatar.trim());
      } catch {
        setProfileError("Please enter a valid avatar URL.");
        return;
      }
    }

    try {
      setProfileLoading(true);

      await authService.updateProfile({
        name: name.trim(),
        avatar: avatar.trim() || null,
      });

      await refreshUser();

      setProfileMessage("Profile updated successfully.");
    } catch (error) {
      setProfileError(getErrorMessage(error));
    } finally {
      setProfileLoading(false);
    }
  };

  // Update password
  const handlePasswordUpdate = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (newPassword.length < 8) {
      setPasswordError(
        "New password must contain at least 8 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordError(
        "New password must be different from current password."
      );
      return;
    }

    try {
      setPasswordLoading(true);

      const response = await authService.changePassword({
        currentPassword,
        newPassword,
      });

      setPasswordMessage(response.message);

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      setPasswordError(getErrorMessage(error));
    } finally {
      setPasswordLoading(false);
    }
  };

  // Update workspace
  const handleWorkspaceUpdate = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setWorkspaceMessage("");
    setWorkspaceError("");

    if (!selectedWorkspace) return;

    const trimmedName = workspaceName.trim();

    if (trimmedName.length < 2) {
      setWorkspaceError(
        "Workspace name must contain at least 2 characters."
      );
      return;
    }

    if (trimmedName === selectedWorkspace.name) {
      return;
    }

    try {
      const updatedWorkspace =
        await updateWorkspace.mutateAsync({
          id: selectedWorkspace.id,
          data: {
            name: trimmedName,
          },
        });

      setSelectedWorkspace(updatedWorkspace);
      setWorkspaceName(updatedWorkspace.name);

      setWorkspaceMessage(
        "Workspace updated successfully."
      );
    } catch (error) {
      setWorkspaceError(getErrorMessage(error));
    }
  };

  // Delete workspace
  const handleWorkspaceDelete = async () => {
    if (!selectedWorkspace || !canManageWorkspace) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${selectedWorkspace.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setWorkspaceError("");
    setWorkspaceMessage("");

    try {
      await deleteWorkspace.mutateAsync(
        selectedWorkspace.id
      );

      setSelectedWorkspace(null);
      router.push("/dashboard");
    } catch (error) {
      setWorkspaceError(getErrorMessage(error));
    }
  };

  // Loading screen
  if (loading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
      </main>
    );
  }

  // Authentication check
  if (!user) {
    return (
      <main className="p-6">
        <p className="text-sm text-red-600">
          Please log in to access account settings.
        </p>
      </main>
    );
  }

  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <main className="mx-auto w-full max-w-5xl space-y-8 p-4 sm:p-6 lg:p-8">

      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Settings
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Manage your profile, workspace and account security.
        </p>
      </div>

      {/* Account overview */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-blue-100 text-xl font-bold text-blue-700">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="h-full w-full object-cover"
              />
            ) : (
              initials || <UserRound size={28} />
            )}
          </div>

          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {user.name}
            </h2>

            <p className="text-sm text-slate-500">
              {user.email}
            </p>

            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">
              <ShieldCheck size={13} />
              Account active
            </span>
          </div>
        </div>
      </section>

      {/* Profile settings */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
              <User size={20} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900">
                Profile Information
              </h2>

              <p className="text-sm text-slate-500">
                Update your personal account information.
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleProfileUpdate}
          className="space-y-5 p-5"
        >
          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Full Name
            </label>

            <input
              id="name"
              type="text"
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              required
              minLength={2}
              maxLength={50}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              placeholder="Enter your name"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Email Address
            </label>

            <div className="relative">
              <Mail
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                id="email"
                type="email"
                value={user.email}
                readOnly
                className="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm text-slate-500"
              />
            </div>

            <p className="mt-1 text-xs text-slate-400">
              Email address cannot currently be changed.
            </p>
          </div>

          <div>
            <label
              htmlFor="avatar"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Avatar URL
            </label>

            <input
              id="avatar"
              type="url"
              value={avatar}
              onChange={(event) =>
                setAvatar(event.target.value)
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              placeholder="https://example.com/avatar.jpg"
            />

            <p className="mt-1 text-xs text-slate-400">
              Enter an image URL or leave it empty.
            </p>
          </div>

          {profileError && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {profileError}
            </p>
          )}

          {profileMessage && (
            <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {profileMessage}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={profileLoading}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {profileLoading ? (
                <Loader2
                  size={16}
                  className="animate-spin"
                />
              ) : (
                <Save size={16} />
              )}

              Save Profile
            </button>
          </div>
        </form>
      </section>

      {/* Password settings */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-purple-50 p-2 text-purple-600">
              <Lock size={20} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900">
                Change Password
              </h2>

              <p className="text-sm text-slate-500">
                Keep your FlowLedger account secure.
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handlePasswordUpdate}
          className="space-y-5 p-5"
        >
          <div>
            <label
              htmlFor="currentPassword"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Current Password
            </label>

            <input
              id="currentPassword"
              type="password"
              value={currentPassword}
              onChange={(event) =>
                setCurrentPassword(event.target.value)
              }
              required
              minLength={8}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              placeholder="Enter current password"
            />
          </div>

          <div>
            <label
              htmlFor="newPassword"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              New Password
            </label>

            <input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={(event) =>
                setNewPassword(event.target.value)
              }
              required
              minLength={8}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              placeholder="Enter new password"
            />
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Confirm New Password
            </label>

            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(event) =>
                setConfirmPassword(event.target.value)
              }
              required
              minLength={8}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              placeholder="Confirm new password"
            />
          </div>

          {passwordError && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {passwordError}
            </p>
          )}

          {passwordMessage && (
            <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {passwordMessage}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={passwordLoading}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {passwordLoading ? (
                <Loader2
                  size={16}
                  className="animate-spin"
                />
              ) : (
                <Lock size={16} />
              )}

              Update Password
            </button>
          </div>
        </form>
      </section>

      {/* Workspace settings */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
              <Building2 size={20} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900">
                Workspace Settings
              </h2>

              <p className="text-sm text-slate-500">
                Manage your current workspace information.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-5 p-5">
          {!selectedWorkspace ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
              <Building2
                size={28}
                className="mx-auto text-slate-400"
              />

              <h3 className="mt-2 font-semibold text-slate-800">
                No workspace selected
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Select a workspace from the sidebar to manage its settings.
              </p>
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Your workspace role
                  </p>

                  <p className="mt-2 font-semibold text-slate-900">
                    {selectedWorkspace.role}
                  </p>
                </div>

                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Workspace members
                  </p>

                  <p className="mt-2 font-semibold text-slate-900">
                    {workspaceMembers.length}
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleWorkspaceUpdate}
                className="space-y-4"
              >
                <div>
                  <label
                    htmlFor="workspaceName"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Workspace Name
                  </label>

                  <input
                    id="workspaceName"
                    type="text"
                    value={workspaceName}
                    onChange={(event) =>
                      setWorkspaceName(event.target.value)
                    }
                    disabled={!canManageWorkspace}
                    required
                    minLength={2}
                    maxLength={50}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500"
                    placeholder="Enter workspace name"
                  />
                </div>

                <div>
                  <label
                    htmlFor="workspaceSlug"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Workspace Slug
                  </label>

                  <input
                    id="workspaceSlug"
                    type="text"
                    value={selectedWorkspace.slug}
                    readOnly
                    className="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-500"
                  />

                  <p className="mt-1 text-xs text-slate-400">
                    Workspace slug cannot currently be changed.
                  </p>
                </div>

                {workspaceError && (
                  <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                    {workspaceError}
                  </p>
                )}

                {workspaceMessage && (
                  <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                    {workspaceMessage}
                  </p>
                )}

                {canManageWorkspace && (
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={
                        updateWorkspace.isPending ||
                        workspaceName.trim() ===
                          selectedWorkspace.name
                      }
                      className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {updateWorkspace.isPending ? (
                        <Loader2
                          size={16}
                          className="animate-spin"
                        />
                      ) : (
                        <Pencil size={16} />
                      )}

                      Save Workspace
                    </button>
                  </div>
                )}

                {!canManageWorkspace && (
                  <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
                    Only the workspace owner can change workspace settings.
                  </p>
                )}
              </form>

              {canManageWorkspace && (
                <div className="border-t border-red-100 pt-5">
                  <h3 className="font-semibold text-red-700">
                    Danger Zone
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Deleting this workspace is permanent. Make sure
                    you really want to continue.
                  </p>

                  <button
                    type="button"
                    onClick={handleWorkspaceDelete}
                    disabled={deleteWorkspace.isPending}
                    className="mt-4 inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {deleteWorkspace.isPending ? (
                      <Loader2
                        size={16}
                        className="animate-spin"
                      />
                    ) : (
                      <Trash2 size={16} />
                    )}

                    Delete Workspace
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Account details */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 font-semibold text-slate-900">
          Account Details
        </h2>

        <div className="space-y-3 text-sm">
          <div className="flex flex-wrap justify-between gap-2">
            <span className="text-slate-500">
              Account ID
            </span>

            <span className="break-all font-medium text-slate-700">
              {user.id}
            </span>
          </div>

          <div className="flex flex-wrap justify-between gap-2">
            <span className="text-slate-500">
              Member Since
            </span>

            <span className="font-medium text-slate-700">
              {new Date(user.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}
