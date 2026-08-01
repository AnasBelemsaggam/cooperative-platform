"use client";

import { ChangeEvent, useEffect, useState } from "react";
import { useLanguage } from "@/features/i18n/use-language";
import { api } from "@/lib/api/client";
import type { ApiResponse, RequestDocument, RequestDocumentChecklist } from "@/types/api";

const requiredDocuments = [
  { code: "denomination_request", fr: "Demande d’approbation de la dénomination", ar: "طلب الموافقة على التسمية" },
  { code: "member_list", fr: "Liste des membres fondateurs", ar: "لائحة الأعضاء المؤسسين" },
  { code: "identity_copies", fr: "Copies des pièces d’identité", ar: "نسخ بطائق التعريف" },
  { code: "draft_statutes", fr: "Projet de statuts", ar: "مشروع النظام الأساسي" },
  { code: "capital_certificate", fr: "Certificat bancaire du capital", ar: "شهادة بنكية لرأس المال" },
  { code: "local_receipt", fr: "Récépissé de dépôt local", ar: "وصل الإيداع المحلي" },
  { code: "registry_request", fr: "Demande d’immatriculation", ar: "طلب التسجيل" },
];

const statusOptions = {
  fr: [["missing", "Manquant"], ["received", "Reçu"], ["valid", "Valide"], ["needs_correction", "À corriger"]],
  ar: [["missing", "ناقص"], ["received", "تم الاستلام"], ["valid", "صالح"], ["needs_correction", "يحتاج تصحيحاً"]],
};

const statusLabels = {
  fr: { missing: "Manquant", received: "Reçu", valid: "Valide", needs_correction: "À corriger" },
  ar: { missing: "ناقص", received: "تم الاستلام", valid: "صالح", needs_correction: "يحتاج تصحيحاً" },
};

export function requestDocumentLabel(code: string, isArabic: boolean) {
  const match = requiredDocuments.find(document => document.code === code);
  return match ? (isArabic ? match.ar : match.fr) : code;
}

function fallbackItems(isArabic: boolean): RequestDocument[] {
  return requiredDocuments.map(document => ({
    id: null,
    code: document.code,
    label: isArabic ? document.ar : document.fr,
    filePath: null,
    hasFile: false,
    downloadUrl: null,
    status: "missing",
    uploadedAt: null,
  }));
}

function normalizeChecklist(checklist: RequestDocumentChecklist, isArabic: boolean): RequestDocumentChecklist {
  const items = checklist.items.length > 0 ? checklist.items : fallbackItems(isArabic);
  const localizedItems = items.map(document => ({ ...document, label: requestDocumentLabel(document.code, isArabic) }));
  const complete = localizedItems.filter(document => ["received", "valid"].includes(document.status)).length;
  const total = localizedItems.length;

  return {
    items: localizedItems,
    complete,
    total,
    progress: total > 0 ? Math.round((complete / total) * 100) : 0,
  };
}

function formatDocumentDate(value: string | null, isArabic: boolean) {
  if (!value) return null;
  return new Intl.DateTimeFormat(isArabic ? "ar-MA" : "fr-FR", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}

export function DocumentChecklist({
  requestId,
  checklist,
  mode = "admin",
  onChanged,
}: {
  requestId: number;
  checklist: RequestDocumentChecklist;
  mode?: "admin" | "user";
  onChanged?: () => void;
}) {
  const { language, isArabic } = useLanguage();
  const [state, setState] = useState(() => normalizeChecklist(checklist, isArabic));
  const [saving, setSaving] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});

  useEffect(() => {
    setState(normalizeChecklist(checklist, isArabic));
  }, [checklist, requestId, isArabic]);

  async function updateDocument(documentType: string, status: string) {
    setSaving(documentType);
    setMessage(null);

    try {
      const response = await api.put<ApiResponse<RequestDocumentChecklist>>(`/cooperative-requests/${requestId}/documents`, {
        documentType,
        status,
        note: notes[documentType] ?? "",
      });
      setState(normalizeChecklist(response.data, isArabic));
      setNotes(current => ({ ...current, [documentType]: "" }));
      setMessage(isArabic ? "تم تحديث الوثيقة." : "Document mis à jour.");
      onChanged?.();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : isArabic ? "تعذر تحديث الوثيقة." : "Impossible de mettre à jour le document.");
    } finally {
      setSaving(null);
    }
  }

  async function uploadDocument(documentType: string, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["application/pdf", "image/jpeg", "image/png"];
    if (!allowedTypes.includes(file.type)) {
      event.target.value = "";
      setMessage(isArabic ? "الصيغ المقبولة: PDF أو JPG أو PNG." : "Formats acceptés : PDF, JPG ou PNG.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      event.target.value = "";
      setMessage(isArabic ? "يجب ألا يتجاوز حجم الملف 5 ميغابايت." : "Le fichier ne doit pas dépasser 5 Mo.");
      return;
    }

    setSaving(documentType);
    setUploadProgress(current => ({ ...current, [documentType]: 0 }));
    setMessage(null);

    const body = new FormData();
    body.append("documentType", documentType);
    body.append("file", file);

    try {
      const response = await api.upload<ApiResponse<RequestDocumentChecklist>>(
        `/cooperative-requests/${requestId}/documents/upload`,
        body,
        progress => setUploadProgress(current => ({ ...current, [documentType]: progress })),
      );
      setState(normalizeChecklist(response.data, isArabic));
      setMessage(isArabic ? "تم رفع الوثيقة." : "Document téléversé.");
      onChanged?.();
      event.target.value = "";
    } catch (error) {
      setMessage(error instanceof Error ? error.message : isArabic ? "تعذر رفع الوثيقة." : "Impossible de téléverser le document.");
    } finally {
      setSaving(null);
      setUploadProgress(current => {
        const next = { ...current };
        delete next[documentType];
        return next;
      });
    }
  }

  async function downloadDocument(document: RequestDocument) {
    if (!document.downloadUrl) return;

    setSaving(document.code);
    setMessage(null);

    try {
      await api.download(document.downloadUrl.replace(/^\/api/, ""), `${document.code}.pdf`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : isArabic ? "تعذر فتح الوثيقة." : "Impossible d'ouvrir le document.");
    } finally {
      setSaving(null);
    }
  }

  return <section className="review-card wide document-checklist-admin" dir={isArabic ? "rtl" : "ltr"}>
    <div className="document-admin-head">
      <div>
        <h2>{mode === "admin" ? (isArabic ? "مراجعة الوثائق" : "Vérification des documents") : (isArabic ? "الوثائق المطلوب رفعها" : "Documents à téléverser")}</h2>
        <p>
          {mode === "admin"
            ? (isArabic ? `${state.complete} وثيقة مستلمة أو صالحة من أصل ${state.total}.` : `${state.complete} document(s) reçu(s) ou validé(s) sur ${state.total}.`)
            : (isArabic ? "أضف ملفات PDF أو صوراً. ستقوم الإدارة بتغيير حالتها لاحقاً." : "Ajoutez vos fichiers PDF ou images. L'administration changera ensuite leur statut.")}
        </p>
      </div>
      <strong>{state.progress}%</strong>
    </div>
    <div className="document-progress"><i style={{ width: `${state.progress}%` }}/></div>
    {state.items.length === 0 && <p className="document-admin-message">{isArabic ? "لا توجد وثائق حالياً." : "Aucun document à afficher pour le moment."}</p>}
    <div className="document-admin-list">
      {state.items.map(document => (
        <article className={`document-admin-row ${document.status}`} key={document.code}>
          <div>
            <strong>{document.label} <em className="document-required-badge">{isArabic ? "ضروري" : "Obligatoire"}</em></strong>
            <span>{statusLabels[language][document.status as keyof typeof statusLabels.fr] ?? document.status}</span>
            {document.uploadedAt && <small>{isArabic ? "آخر رفع" : "Dernier dépôt"} : {formatDocumentDate(document.uploadedAt, isArabic)}</small>}
          </div>
          <div className="document-actions">
            {mode === "admin" && <>
              <input className="document-note-input" value={notes[document.code] ?? ""} disabled={saving === document.code} onChange={event => setNotes(current => ({ ...current, [document.code]: event.target.value }))} placeholder={isArabic ? "ملاحظة داخلية أو رسالة للمستخدم" : "Note interne ou message utilisateur"} />
              <select value={document.status} disabled={saving === document.code} onChange={event => updateDocument(document.code, event.target.value)}>
                {statusOptions[language].map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </>}
            {mode === "user" && <label className="upload-control">
              <input type="file" accept=".pdf,.jpg,.jpeg,.png" disabled={saving === document.code} onChange={event => uploadDocument(document.code, event)} />
              {saving === document.code
                ? `${isArabic ? "جار الرفع" : "Téléversement"} ${uploadProgress[document.code] ?? 0}%`
                : document.downloadUrl ? (isArabic ? "استبدال" : "Remplacer") : (isArabic ? "رفع" : "Téléverser")}
            </label>}
            {document.downloadUrl && <button className="document-open-link" type="button" disabled={saving === document.code} onClick={() => downloadDocument(document)}>{isArabic ? "فتح" : "Ouvrir"}</button>}
          </div>
        </article>
      ))}
    </div>
    {mode === "user" && <p className="document-upload-help">{isArabic ? "الصيغ المقبولة: PDF وJPG وPNG — الحجم الأقصى: 5 ميغابايت لكل وثيقة." : "Formats acceptés : PDF, JPG et PNG — 5 Mo maximum par document."}</p>}
    {message && <p className="document-admin-message">{message}</p>}
  </section>;
}
