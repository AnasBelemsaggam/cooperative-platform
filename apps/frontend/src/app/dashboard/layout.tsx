import type { ReactNode } from "react";

import { AdminDashboardGate } from "@/features/dashboard/components/admin-dashboard-gate";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <AdminDashboardGate>{children}</AdminDashboardGate>;
}
