export interface ApiResponse<T> { data: T; message?: string; }
export interface ApiError { message: string; errors?: Record<string, string[]>; }

export interface Exhibition {
  id: number;
  slug: string;
  title: string;
  location: string;
  region: string;
  period: string;
  category: string;
  summary: string;
  audience: string;
  status: "open" | "planned" | "closed";
  standApplicationsCloseAt: string | null;
  featured: boolean;
}

export interface ExhibitionAgenda {
  featured: Exhibition | null;
  items: Exhibition[];
  benefits: Array<{ title: string; description: string }>;
}

export interface OfficialResource {
  title: string;
  description: string;
  file: string;
  meta: string;
  category: string;
}

export interface CooperativeRequest {
  id: number;
  cooperativeId: number;
  cooperativeName: string;
  requestType: string;
  status: "draft" | "submitted" | "under_review" | "approved" | "rejected" | string;
  submittedAt: string | null;
  address: string | null;
  membersCount: number | null;
  womenRate: number | null;
  description: string | null;
  payload?: {
    reference?: string;
    categoryName?: string;
    region?: string;
    province?: string;
    contactName?: string;
    phone?: string;
    email?: string;
    documentsReady?: string[];
    activityDescription?: string;
  } | null;
  reviewedAt?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface RequestDocument {
  id: number | null;
  code: string;
  label: string;
  filePath: string | null;
  hasFile: boolean;
  downloadUrl: string | null;
  status: "missing" | "received" | "valid" | "needs_correction" | string;
  uploadedAt: string | null;
}

export interface RequestDocumentChecklist {
  items: RequestDocument[];
  progress: number;
  complete: number;
  total: number;
}
