import { call, authedCall } from "../client";
import type { LoginResponse, MeResponse } from "../types";

export const authApi = {
  register: (p: {
    full_name: string;
    roll_no:string;
    email?: string;
    phone?: string;
    password: string;
  }) =>
    call<{ user_id: string }>("/auth/register", { method: "POST", body: p }),

  login: (identifier: string, password: string) =>
    call<LoginResponse>("/auth/login", {
      method: "POST",
      body: { identifier, password },
    }),

  refresh: (refresh_token: string) =>
    call<{ access_token: string; refresh_token: string; expires_in?: number }>(
      "/auth/refresh",
      { method: "POST", body: { refresh_token } },
    ),

  logout: (refresh_token: string) =>
    call<null>("/auth/logout", { method: "POST", body: { refresh_token } }),

  me: () => authedCall<MeResponse>("/auth/me"),
};
