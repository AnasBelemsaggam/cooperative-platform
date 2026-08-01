"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLanguage } from "@/features/i18n/use-language";
import { api } from "@/lib/api/client";

export function DeleteRequestButton({
  requestId,
  redirectTo,
  label,
}: {
  requestId: number;
  redirectTo: string;
  label?: string;
}) {
  const router = useRouter();
  const { isArabic } = useLanguage();
  const [deleting, setDeleting] = useState(false);

  async function destroy() {
    const confirmed = window.confirm(isArabic ? "تأكيد حذف هذا الطلب؟" : "Confirmer la suppression de cette demande ?");
    if (!confirmed) return;

    setDeleting(true);

    try {
      await api.delete(`/cooperative-requests/${requestId}`);
      window.location.href = redirectTo;
    } catch (error) {
      alert(error instanceof Error ? error.message : isArabic ? "تعذر حذف الطلب." : "Impossible de supprimer la demande.");
      setDeleting(false);
      router.refresh();
    }
  }

  return <button className="danger-button" type="button" disabled={deleting} onClick={destroy}>
    {deleting ? (isArabic ? "جار الحذف..." : "Suppression...") : label ?? (isArabic ? "حذف الطلب" : "Supprimer la demande")}
  </button>;
}
