"use client";

import { ChangeEvent, useState } from "react";
import { api } from "@/lib/api/client";
import type { ApiResponse, RequestDocumentChecklist } from "@/types/api";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

const statusOptions = [
  ["missing", "Manquant"],
  ["received", "Reçu"],
  ["valid", "Validé"],
  ["needs_correction", "À corriger"],
];

const statusLabels: Record<string, string> = {
  missing: "Manquant",
  received: "Reçu",
  valid: "Validé",
  needs_correction: "À corriger",
};

export function DocumentChecklist({ requestId, checklist }: { requestId: number; checklist: RequestDocumentChecklist }) {
  const [state, setState] = useState(checklist);
  const [saving, setSaving] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function updateDocument(documentType: string, status: string) {
    setSaving(documentType);
    setMessage(null);

    try {
      const response = await api.put<ApiResponse<RequestDocumentChecklist>>(`/cooperative-requests/${requestId}/documents`, {
        documentType,
        status,
      });
      setState(response.data);
      setMessage("Checklist enregistrée dans SQL Server.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Impossible de mettre à jour le document.");
    } finally {
      setSaving(null);
    }
  }

  async function uploadDocument(documentType: string, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setSaving(documentType);
    setMessage(null);

    const body = new FormData();
    body.append("documentType", documentType);
    body.append("file", file);

    try {
      const response = await api.post<ApiResponse<RequestDocumentChecklist>>(`/cooperative-requests/${requestId}/documents/upload`, body);
      setState(response.data);
      setMessage("Document téléversé et enregistré.");
      event.target.value = "";
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Impossible de téléverser le document.");
    } finally {
      setSaving(null);
    }
  }

  return <section className="review-card wide document-checklist-admin">
    <div className="document-admin-head">
      <div>
        <h2>Checklist documentaire</h2>
        <p>{state.complete} document(s) reçu(s) ou validé(s) sur {state.total}.</p>
      </div>
      <strong>{state.progress}%</strong>
    </div>
    <div className="document-progress"><i style={{ width: `${state.progress}%` }}/></div>
    <div className="document-admin-list">
      {state.items.map(document => (
        <article className={`document-admin-row ${document.status}`} key={document.code}>
          <div>
            <strong>{document.label}</strong>
            <span>{statusLabels[document.status] ?? document.status}</span>
          </div>
          <div className="document-actions">
            <select value={document.status} disabled={saving === document.code} onChange={event => updateDocument(document.code, event.target.value)}>
              {statusOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
            <label className="upload-control">
              <input type="file" accept=".pdf,.jpg,.jpeg,.png" disabled={saving === document.code} onChange={event => uploadDocument(document.code, event)} />
              {saving === document.code ? "..." : "Téléverser"}
            </label>
            {document.downloadUrl && <a className="document-open-link" href={`${API_URL.replace(/\/$/, "")}${document.downloadUrl.replace(/^\/api/, "")}`} target="_blank">Ouvrir</a>}
          </div>
        </article>
      ))}
    </div>
    {message && <p className="document-admin-message">{message}</p>}
  </section>;
}
