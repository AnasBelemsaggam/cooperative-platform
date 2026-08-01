"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { useLanguage } from "@/features/i18n/use-language";
import { api } from "@/lib/api/client";
import type { ApiResponse, CooperativeRequest } from "@/types/api";

const statuses = {
  fr: [["submitted", "Déposée"], ["under_review", "En cours de vérification"], ["documents_missing", "Documents incomplets"], ["awaiting_correction", "En attente de correction"], ["approved", "Approuvée"], ["rejected", "Rejetée"]],
  ar: [["submitted", "مودعة"], ["under_review", "قيد المراجعة"], ["documents_missing", "وثائق ناقصة"], ["awaiting_correction", "في انتظار التصحيح"], ["approved", "مقبولة"], ["rejected", "مرفوضة"]],
};

export function RequestStatusForm({ request, onUpdated }: { request: CooperativeRequest; onUpdated?: (request: CooperativeRequest) => void }) {
  const router = useRouter();
  const { language, isArabic } = useLanguage();
  const [status, setStatus] = useState(request.status);
  const [note, setNote] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const response = await api.put<ApiResponse<CooperativeRequest>>(`/cooperative-requests/${request.id}/status`, { status, note });
      setMessage(isArabic ? "تم تحديث الحالة." : "Statut mis à jour.");
      setNote("");
      onUpdated?.(response.data);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : isArabic ? "تعذر تحديث الحالة." : "Impossible de mettre à jour le statut.");
    } finally {
      setSaving(false);
    }
  }

  return <form className="status-form" onSubmit={submit}>
    <label>{isArabic ? "الحالة الإدارية" : "Statut administratif"}
      <select value={status} onChange={event => setStatus(event.target.value)}>
        {statuses[language].map(([value, label]) => <option value={value} key={value}>{label}</option>)}
      </select>
    </label>
    <label>{isArabic ? "ملاحظة للملف" : "Note pour le dossier"}
      <textarea value={note} onChange={event => setNote(event.target.value)} placeholder={isArabic ? "مثال: شهادة بنكية ناقصة، يرجى تصحيحها." : "Exemple : certificat bancaire manquant, merci de le corriger."} />
    </label>
    <button disabled={saving}>{saving ? (isArabic ? "جار الحفظ..." : "Enregistrement...") : (isArabic ? "تحديث" : "Mettre à jour")}</button>
    {message && <p>{message}</p>}
  </form>;
}
