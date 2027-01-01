import api from "@/lib/axios";

import {
  AuthRequest,
  AuthResponse,
  RegisterRequest,
  UserResponse,
  UpdateProfileRequest,
  ChangePasswordRequest,
  MessageResponse,
} from "@/types/auth.types";

const authService = {
  async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>(
      "/auth/register",
      data
    );

    return response.data;
  },

  async login(data: AuthRequest): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>(
      "/auth/login",
      data
    );

    return response.data;
  },

  async getMe(): Promise<UserResponse> {
    const response = await api.get<UserResponse>("/auth/me");

    return response.data;
  },

  async updateProfile(
    data: UpdateProfileRequest
  ): Promise<UserResponse> {
    const response = await api.patch<UserResponse>(
      "/auth/profile",
      data
    );

    return response.data;
  },

  async changePassword(
    data: ChangePasswordRequest
  ): Promise<MessageResponse> {
    const response = await api.patch<MessageResponse>(
      "/auth/change-password",
      data
    );

    return response.data;
  },
};

export default authService;