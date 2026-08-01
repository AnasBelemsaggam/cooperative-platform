"use client";

import { ReactNode } from "react";
import { RoleGate } from "@/features/auth/role-gate";

export function AdminDashboardGate({ children }: { children: ReactNode }) {
  return <RoleGate role="admin">{children}</RoleGate>;
}
