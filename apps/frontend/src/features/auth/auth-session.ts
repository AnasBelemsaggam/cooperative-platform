"use client";

import { api } from "@/lib/api/client";
import type { ApiResponse, AuthPayload, AuthUser } from "@/types/api";

export function saveSession(payload: AuthPayload) {
  window.localStorage.setItem("auth_token", payload.token);
  window.localStorage.setItem("auth_user", JSON.stringify(payload.user));
}

export function readUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem("auth_user");
  return raw ? JSON.parse(raw) as AuthUser : null;
}

export function clearSession() {
  window.localStorage.removeItem("auth_token");
  window.localStorage.removeItem("auth_user");
}

export async function logout() {
  try {
    await api.post("/auth/logout", {});
  } finally {
    clearSession();
    window.location.href = "/";
  }
}

export async function refreshMe(): Promise<AuthUser | null> {
  try {
    const response = await api.get<ApiResponse<AuthUser>>("/auth/me");
    window.localStorage.setItem("auth_user", JSON.stringify(response.data));
    return response.data;
  } catch {
    clearSession();
    return null;
  }
}
