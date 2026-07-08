import { ResourceLibrary } from "@/features/portal/components/resource-library";
import { api } from "@/lib/api/client";
import type { ApiResponse, OfficialResource } from "@/types/api";

async function getResources(): Promise<OfficialResource[] | undefined> {
  try {
    const response = await api.get<ApiResponse<OfficialResource[]>>("/resources");
    return response.data;
  } catch {
    return undefined;
  }
}

export default async function ResourcesPage() {
  const resources = await getResources();
  return <ResourceLibrary resources={resources} />;
}
