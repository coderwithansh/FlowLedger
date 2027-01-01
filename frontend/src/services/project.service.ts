import api from "@/lib/axios";

import type {
  Project,
  CreateProjectRequest,
  UpdateProjectRequest,
  ProjectResponse,
  ProjectsResponse,
} from "@/types/project.types";

const projectService = {
  // Get all projects available to the logged-in user.
  async getProjects(): Promise<Project[]> {
    const response = await api.get<ProjectsResponse>("/projects");

    return response.data.data.projects;
  },

  // Get one project by ID.
  async getProjectById(id: string): Promise<Project> {
    const response = await api.get<ProjectResponse>(
      `/projects/${id}`
    );

    return response.data.data.project;
  },

  // Create a new project.
  async createProject(
    data: CreateProjectRequest
  ): Promise<Project> {
    const response = await api.post<ProjectResponse>(
      "/projects",
      data
    );

    return response.data.data.project;
  },

  // Update an existing project.
  async updateProject(
    id: string,
    data: UpdateProjectRequest
  ): Promise<Project> {
    const response = await api.patch<ProjectResponse>(
      `/projects/${id}`,
      data
    );

    return response.data.data.project;
  },

  // Delete a project.
  async deleteProject(id: string): Promise<void> {
    await api.delete(`/projects/${id}`);
  },
};

export default projectService;
