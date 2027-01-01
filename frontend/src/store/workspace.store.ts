"use client";

import { create } from "zustand";
import type { Workspace } from "@/types/workspace.types";

interface WorkspaceState {
  selectedWorkspace: Workspace | null;
  setSelectedWorkspace: (workspace: Workspace | null) => void;
  clearSelectedWorkspace: () => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
  selectedWorkspace: null,

  setSelectedWorkspace: (workspace) =>
    set({ selectedWorkspace: workspace }),

  clearSelectedWorkspace: () =>
    set({ selectedWorkspace: null }),
}));
