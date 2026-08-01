"use client";

import { ReactNode, useEffect, useState } from "react";
import { readUser, refreshMe } from "@/features/auth/auth-session";
import type { AuthUser } from "@/types/api";

function canOpen(role: "admin" | "cooperative", current: AuthUser | null) {
  if (!current) return false;
  if (role === "admin") return current.role === "admin";
  return current.role !== "admin";
}

function redirectFor(role: "admin" | "cooperative", current: AuthUser | null) {
  if (!current) return `/login?next=${encodeURIComponent(window.location.pathname)}`;
  if (role === "admin" && current.role !== "admin") return "/mon-dossier";
  if (role === "cooperative" && current.role === "admin") return "/dashboard";
  return null;
}

export function RoleGate({ role, children }: { role: "admin" | "cooperative"; children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const cached = readUser();

    if (canOpen(role, cached)) {
      setUser(cached);
      setChecking(false);
    }

    refreshMe().then(current => {
      setUser(current);
      const redirectTo = redirectFor(role, current);
      if (redirectTo) {
        window.location.href = redirectTo;
        return;
      }
      setChecking(false);
    });
  }, [role]);

  if (checking) return <main className="auth-page"><div className="auth-card auth-card-loading" aria-label="loading">...</div></main>;
  if (!canOpen(role, user)) return null;

  return children;
}
