"use client";

import { useEffect, useState } from "react";

import { DocumentManagerPanel } from "@/features/dashboard/components/dashboard";
import { AdminPageShell } from "@/features/dashboard/components/admin-page-shell";
import { useLanguage } from "@/features/i18n/use-language";
import { api } from "@/lib/api/client";
import type { ApiResponse, OfficialDocument } from "@/types/api";

export default function AdminDocumentsPage() {
  const { isArabic } = useLanguage();
  const [items, setItems] = useState<OfficialDocument[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<ApiResponse<OfficialDocument[]>>("/admin/documents")
      .then((response) => setItems(response.data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminPageShell
      title={isArabic ? "تدبير الوثائق" : "Gestion des documents"}
      subtitle={
        isArabic
          ? "أضيفوا الوثائق الرسمية وحدّثوا العناوين والأوصاف والتصنيفات."
          : "Téléversez les PDF officiels et maintenez les titres, descriptions et catégories à jour."
      }
    >
      {loading ? (
        <div className="dashboard-loading">{isArabic ? "جار تحميل الوثائق..." : "Chargement des documents..."}</div>
      ) : (
        <DocumentManagerPanel initialDocuments={items} />
      )}
    </AdminPageShell>
  );
}
