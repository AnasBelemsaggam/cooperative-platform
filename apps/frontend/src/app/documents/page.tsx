import { DocumentLibrary } from "@/features/portal/components/document-library";
import { api } from "@/lib/api/client";
import type { ApiResponse, OfficialDocument } from "@/types/api";

async function getDocuments(): Promise<OfficialDocument[] | undefined> {
  try {
    const response = await api.get<ApiResponse<OfficialDocument[]>>("/documents");
    return response.data;
  } catch {
    return undefined;
  }
}

export default async function DocumentsPage() {
  const documents = await getDocuments();
  return <DocumentLibrary documents={documents} />;
}
