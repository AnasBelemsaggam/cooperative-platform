"use client";

import { useEffect, useState } from "react";
import { AdminPageShell } from "@/features/dashboard/components/admin-page-shell";
import { useLanguage } from "@/features/i18n/use-language";
import { AdminAccountsPanel } from "@/features/dashboard/components/dashboard";
import { api } from "@/lib/api/client";
import type { ApiResponse, AuthUser } from "@/types/api";

export default function AdminUsersPage() {
  const { isArabic } = useLanguage();
  const [admins, setAdmins] = useState<AuthUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<ApiResponse<AuthUser[]>>("/admin/users")
      .then(response => setAdmins(response.data))
      .catch(() => setAdmins([]))
      .finally(() => setLoading(false));
  }, []);

  return <AdminPageShell title={isArabic ? "تدبير المسؤولين" : "Gestion des administrateurs"} subtitle={isArabic ? "أنشئوا أو احذفوا الحسابات الداخلية المسموح لها بمعالجة الملفات." : "Créez ou supprimez les comptes internes autorisés à traiter les dossiers."}>
    {loading ? <div className="dashboard-loading">{isArabic ? "جار تحميل المسؤولين..." : "Chargement des administrateurs..."}</div> : <AdminAccountsPanel admins={admins}/>}
  </AdminPageShell>;
}
