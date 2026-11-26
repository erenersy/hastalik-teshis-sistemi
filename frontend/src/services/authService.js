import { apiClient } from "./apiClient";
export const authService = {
  loginUser: (data) => apiClient("/auth/login", { method: "POST", body: data }),
  logoutUser: () => apiClient("/auth/logout", { method: "POST" }),
  getSession: () => apiClient("/auth/session"),
};
