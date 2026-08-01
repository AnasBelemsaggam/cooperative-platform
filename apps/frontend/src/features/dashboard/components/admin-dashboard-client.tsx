"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api/client";
import { useLanguage } from "@/features/i18n/use-language";
import type { ApiResponse, AuthUser, CooperativeRequest, Exhibition, OfficialDocument, RequestActivityLog } from "@/types/api";
import { Dashboard } from "./dashboard";

export function AdminDashboardClient() {
  const { isArabic } = useLanguage();
  const [requests, setRequests] = useState<CooperativeRequest[]>([]);
  const [notifications, setNotifications] = useState<RequestActivityLog[]>([]);
  const [admins, setAdmins] = useState<AuthUser[]>([]);
  const [exhibitions, setExhibitions] = useState<Exhibition[]>([]);
  const [documents, setDocuments] = useState<OfficialDocument[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get<ApiResponse<CooperativeRequest[]>>("/cooperative-requests"),
      api.get<ApiResponse<RequestActivityLog[]>>("/admin/notifications").catch(() => ({ data: [] })),
      api.get<ApiResponse<AuthUser[]>>("/admin/users").catch(() => ({ data: [] })),
      api.get<ApiResponse<Exhibition[]>>("/admin/exhibitions").catch(() => ({ data: [] })),
      api.get<ApiResponse<OfficialDocument[]>>("/admin/documents").catch(() => ({ data: [] })),
    ])
      .then(([requestsResponse, notificationsResponse, adminsResponse, exhibitionsResponse, documentsResponse]) => {
        setRequests(requestsResponse.data);
        setNotifications(notificationsResponse.data);
        setAdmins(adminsResponse.data);
        setExhibitions(exhibitionsResponse.data);
        setDocuments(documentsResponse.data);
      })
      .catch(() => {
        setRequests([]);
        setNotifications([]);
        setAdmins([]);
        setExhibitions([]);
        setDocuments([]);
      })
      .finally(() => setLoading(false));
  }, []);

  return loading ? (
    <div className="dashboard-loading">{isArabic ? "جار تحميل لوحة التحكم..." : "Chargement du tableau de bord..."}</div>
  ) : (
    <Dashboard requests={requests} notifications={notifications} admins={admins} exhibitions={exhibitions} documents={documents} />
  );
}


