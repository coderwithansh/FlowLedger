
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  FolderKanban,
  Plus,
  Search,
  Pencil,
  Trash2,
  CalendarDays,
  X,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

import {
  useProjects,
  useCreateProject,
  useUpdateProject,
  useDeleteProject,
} from "@/hooks/useProjects";

import { useWorkspaceStore } from "@/store/workspace.store";

import type {
  Project,
  ProjectStatus,
  CreateProjectRequest,
  UpdateProjectRequest,
} from "@/types/project.types";

interface ProjectFormData {
  name: string;
  description: string;
  status: ProjectStatus;
  startDate: string;
  dueDate: string;
}

const initialForm: ProjectFormData = {
  name: "",
  description: "",
  status: "ACTIVE",
  startDate: "",
  dueDate: "",
};

const statusStyles: Record<ProjectStatus, string> = {
  ACTIVE: "bg-indigo-50 text-indigo-700",
  COMPLETED: "bg-emerald-50 text-emerald-700",
  ON_HOLD: "bg-amber-50 text-amber-700",
  CANCELLED: "bg-red-50 text-red-700",
};

const statusLabels: Record<ProjectStatus, string> = {
  ACTIVE: "Active",
  COMPLETED: "Completed",
  ON_HOLD: "On Hold",
  CANCELLED: "Cancelled",
};

function formatDate(date: string | null) {
  if (!date) return "Not set";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function ProjectsPage() {
  const { selectedWorkspace } = useWorkspaceStore();

  const {
    data: allProjects = [],
    isLoading,
    isError,
    refetch,
  } = useProjects();

  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const deleteProject = useDeleteProject();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] =
    useState<Project | null>(null);

  const [form, setForm] = useState<ProjectFormData>(initialForm);
  const [formError, setFormError] = useState("");

  const projects = useMemo(() => {
    return allProjects.filter(
      (project) =>
        project.workspaceId === selectedWorkspace?.id
    );
  }, [allProjects, selectedWorkspace?.id]);

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesSearch =
        project.name.toLowerCase().includes(search.toLowerCase()) ||
        (project.description ?? "")
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "ALL" ||
        project.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [projects, search, statusFilter]);

  const activeCount = projects.filter(
    (project) => project.status === "ACTIVE"
  ).length;

  const completedCount = projects.filter(
    (project) => project.status === "COMPLETED"
  ).length;

  const onHoldCount = projects.filter(
    (project) => project.status === "ON_HOLD"
  ).length;

  const openCreateModal = () => {
    setEditingProject(null);
    setForm(initialForm);
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (project: Project) => {
    setEditingProject(project);

    setForm({
      name: project.name,
      description: project.description ?? "",
      status: project.status,
      startDate: project.startDate
        ? project.startDate.slice(0, 10)
        : "",
      dueDate: project.dueDate
        ? project.dueDate.slice(0, 10)
        : "",
    });

    setFormError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingProject(null);
    setForm(initialForm);
    setFormError("");
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setFormError("");

    if (!form.name.trim()) {
      setFormError("Please enter a project name.");
      return;
    }

    if (
      form.startDate &&
      form.dueDate &&
      form.dueDate < form.startDate
    ) {
      setFormError("Due date cannot be before the start date.");
      return;
    }

    try {
      if (editingProject) {
        const updateData: UpdateProjectRequest = {
          name: form.name.trim(),
          description: form.description.trim() || null,
          status: form.status,
          startDate: form.startDate || null,
          dueDate: form.dueDate || null,
        };

        await updateProject.mutateAsync({
          id: editingProject.id,
          data: updateData,
        });
      } else {
        if (!selectedWorkspace) {
          setFormError("Please select a workspace first.");
          return;
        }

        const createData: CreateProjectRequest = {
          name: form.name.trim(),
          description: form.description.trim(),
          status: form.status,
          workspaceId: selectedWorkspace.id,
          ...(form.startDate
            ? { startDate: form.startDate }
            : {}),
          ...(form.dueDate
            ? { dueDate: form.dueDate }
            : {}),
        };

        await createProject.mutateAsync(createData);
      }

      closeModal();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";

      setFormError(message);
    }
  };

  const handleDelete = async (project: Project) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.name}"?`
    );

    if (!confirmed) return;

    try {
      await deleteProject.mutateAsync(project.id);
    } catch {
      window.alert("Unable to delete project. Please try again.");
    }
  };

  const isSaving =
    createProject.isPending || updateProject.isPending;

  if (!selectedWorkspace) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <FolderKanban
          size={36}
          className="mx-auto text-slate-400"
        />
        <h2 className="mt-4 font-semibold text-slate-900">
          Select a workspace
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Choose a workspace from the sidebar to view its projects.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Projects
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage and track all your workspace projects.
          </p>
          <p className="mt-2 text-xs font-medium text-indigo-600">
            Workspace: {selectedWorkspace.name}
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          Create Project
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Projects",
            value: projects.length,
            color: "text-indigo-600",
            bg: "bg-indigo-50",
          },
          {
            label: "Active Projects",
            value: activeCount,
            color: "text-blue-600",
            bg: "bg-blue-50",
          },
          {
            label: "Completed Projects",
            value: completedCount,
            color: "text-emerald-600",
            bg: "bg-emerald-50",
          },
          {
            label: "On Hold",
            value: onHoldCount,
            color: "text-amber-600",
            bg: "bg-amber-50",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div
              className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg ${stat.bg} ${stat.color}`}
            >
              <FolderKanban size={20} />
            </div>

            <p className="text-sm text-slate-500">
              {stat.label}
            </p>

            <p className="mt-1 text-2xl font-bold text-slate-900">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Search and filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
          <Search size={18} className="text-slate-400" />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search projects..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-500"
        >
          <option value="ALL">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="COMPLETED">Completed</option>
          <option value="ON_HOLD">On Hold</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {/* Project cards */}
      {isLoading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          Loading projects...
        </div>
      ) : isError ? (
        <div className="rounded-xl border border-red-200 bg-white p-10 text-center">
          <p className="text-sm text-red-600">
            Unable to load projects.
          </p>

          <button
            onClick={() => refetch()}
            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600"
          >
            <RefreshCw size={15} />
            Try again
          </button>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
            <FolderKanban size={26} />
          </div>

          <h3 className="mt-4 font-semibold text-slate-900">
            {projects.length === 0
              ? "No projects yet"
              : "No matching projects"}
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            {projects.length === 0
              ? "Create your first project to get started."
              : "Try changing your search or status filter."}
          </p>

          {projects.length === 0 && (
            <button
              onClick={openCreateModal}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Plus size={17} />
              Create Project
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="rounded-lg bg-indigo-50 p-3 text-indigo-600">
                    <FolderKanban size={22} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-slate-900">
                      {project.name}
                    </h3>

                    <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                      {project.description ||
                        "No project description added."}
                    </p>
                  </div>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[project.status]}`}
                >
                  {statusLabels[project.status]}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                <div>
                  <p className="flex items-center gap-1.5 text-xs text-slate-400">
                    <CalendarDays size={14} />
                    Start date
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-700">
                    {formatDate(project.startDate)}
                  </p>
                </div>

                <div>
                  <p className="flex items-center gap-1.5 text-xs text-slate-400">
                    <CalendarDays size={14} />
                    Due date
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-700">
                    {formatDate(project.dueDate)}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <span className="text-xs text-slate-400">
                  Created {formatDate(project.createdAt)}
                </span>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/projects/${project.id}`}
                    className="flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
                  >
                    View details
                    <ArrowRight size={14} />
                  </Link>

                  <button
                    onClick={() => openEditModal(project)}
                    title="Edit project"
                    aria-label={`Edit ${project.name}`}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                  >
                    <Pencil size={15} />
                  </button>

                  <button
                    onClick={() => handleDelete(project)}
                    disabled={deleteProject.isPending}
                    title="Delete project"
                    aria-label={`Delete ${project.name}`}
                    className="rounded-lg border border-slate-200 p-2 text-red-500 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingProject
                    ? "Edit Project"
                    : "Create Project"}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Enter your project information below.
                </p>
              </div>

              <button
                onClick={closeModal}
                aria-label="Close modal"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Project name *
                </label>

                <input
                  required
                  value={form.name}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      name: event.target.value,
                    })
                  }
                  placeholder="Enter project name"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Description
                </label>

                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      description: event.target.value,
                    })
                  }
                  placeholder="Describe your project..."
                  className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Status
                </label>

                <select
                  value={form.status}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      status: event.target.value as ProjectStatus,
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="ON_HOLD">On Hold</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Start date
                  </label>

                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        startDate: event.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Due date
                  </label>

                  <input
                    type="date"
                    value={form.dueDate}
                    min={form.startDate || undefined}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        dueDate: event.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {formError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSaving
                    ? "Saving..."
                    : editingProject
                      ? "Save Changes"
                      : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

