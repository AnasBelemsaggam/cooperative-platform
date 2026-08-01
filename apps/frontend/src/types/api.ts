export interface ApiResponse<T> { data: T; message?: string; }
export interface ApiError { message: string; errors?: Record<string, string[]>; }

export interface Exhibition {
  id: number;
  slug: string;
  title: string;
  titleAr?: string | null;
  location: string;
  locationAr?: string | null;
  region: string;
  regionAr?: string | null;
  period: string;
  periodAr?: string | null;
  category: string;
  categoryAr?: string | null;
  summary: string;
  summaryAr?: string | null;
  audience: string;
  audienceAr?: string | null;
  status: "open" | "planned" | "closed";
  standApplicationsCloseAt: string | null;
  imageUrl?: string | null;
  featured: boolean;
}

export interface ExhibitionAgenda {
  featured: Exhibition | null;
  items: Exhibition[];
  benefits: Array<{ title: string; description: string }>;
}

export interface OfficialDocument {
  id?: number;
  title: string;
  description: string;
  file: string;
  meta: string;
  category: string;
  sortOrder?: number;
}

export interface CooperativeRequest {
  id: number;
  cooperativeId: number;
  cooperativeName: string;
  requestType: string;
  status: "draft" | "submitted" | "under_review" | "documents_missing" | "awaiting_correction" | "approved" | "rejected" | string;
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
    communeRurale?: string;
    creationDate?: string;
    onssaApproval?: string;
    benefitedEquipment?: string;
    equipmentNeeds?: string;
    organism?: string;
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

export interface RequestActivityLog {
  id: number;
  requestId: number;
  userId: number | null;
  actorName: string;
  actorRole: string | null;
  action: "status_changed" | "document_status_changed" | "document_uploaded" | string;
  field: string | null;
  oldValue: string | null;
  newValue: string | null;
  note: string | null;
  createdAt: string | null;
  cooperativeName?: string | null;
  isRead?: boolean;
  readAt?: string | null;
}

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  role: "admin" | "cooperative" | "agent" | string;
  status: string;
}

export interface AuthPayload {
  user: AuthUser;
  token: string;
}
