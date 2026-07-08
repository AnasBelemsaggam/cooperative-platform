import { Dashboard } from "@/features/dashboard/components/dashboard";
import { api } from "@/lib/api/client";
import type { ApiResponse, CooperativeRequest } from "@/types/api";

async function getRequests(): Promise<CooperativeRequest[]> {
  try {
    const response = await api.get<ApiResponse<CooperativeRequest[]>>("/cooperative-requests");
    return response.data;
  } catch {
    return [];
  }
}

export default async function DashboardPage() {
  const requests = await getRequests();
  return <Dashboard requests={requests} />;
}
