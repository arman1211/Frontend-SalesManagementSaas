import { apiClient } from "@/lib/api/client";
import { tokenStorage } from "@/lib/auth/token-storage";
import type {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  User,
} from "@/types/auth";

export const authApi = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>("/auth/login/", payload);
    tokenStorage.setTokens(data.tokens.access, data.tokens.refresh);
    return data;
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>(
      "/auth/register/",
      payload,
    );
    tokenStorage.setTokens(data.tokens.access, data.tokens.refresh);
    return data;
  },

  async logout(): Promise<void> {
    const refresh = tokenStorage.getRefresh();
    try {
      if (refresh) {
        await apiClient.post("/auth/logout/", { refresh });
      }
    } finally {
      tokenStorage.clear();
    }
  },

  async me(): Promise<User> {
    const { data } = await apiClient.get<User>("/auth/me/");
    return data;
  },
};
