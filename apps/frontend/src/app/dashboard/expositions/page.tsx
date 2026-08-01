"use client";

import { useEffect, useState } from "react";
import { AdminPageShell } from "@/features/dashboard/components/admin-page-shell";
import { useLanguage } from "@/features/i18n/use-language";
import { ExhibitionManagerPanel } from "@/features/dashboard/components/dashboard";
import { api } from "@/lib/api/client";
import type { ApiResponse, Exhibition } from "@/types/api";

export default function AdminExhibitionsPage() {
  const { isArabic } = useLanguage();
  const [items, setItems] = useState<Exhibition[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<ApiResponse<Exhibition[]>>("/admin/exhibitions")
      .then(response => setItems(response.data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return <AdminPageShell title={isArabic ? "تدبير المعارض" : "Gestion des expositions"} subtitle={isArabic ? "أضيفوا وعدّلوا واحذفوا فرص المشاركة المعروضة في البوابة." : "Ajoutez, modifiez ou supprimez les opportunités de participation affichées sur le portail."}>
    {loading ? <div className="dashboard-loading">{isArabic ? "جار تحميل المعارض..." : "Chargement des expositions..."}</div> : <ExhibitionManagerPanel initialExhibitions={items}/>}
  </AdminPageShell>;
}
