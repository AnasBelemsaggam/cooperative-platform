"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { api } from "@/lib/api/client";
import type { ApiResponse, CooperativeRequest } from "@/types/api";

const statuses = [
  ["submitted", "Déposée"],
  ["under_review", "En traitement"],
  ["approved", "Approuvée"],
  ["rejected", "Rejetée"],
];

export function RequestStatusForm({ request }: { request: CooperativeRequest }) {
  const router = useRouter();
  const [status, setStatus] = useState(request.status);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      await api.put<ApiResponse<CooperativeRequest>>(`/cooperative-requests/${request.id}/status`, { status });
      setMessage("Statut mis à jour dans SQL Server.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Impossible de mettre à jour le statut.");
    } finally {
      setSaving(false);
    }
  }

  return <form className="status-form" onSubmit={submit}>
    <label>Statut administratif
      <select value={status} onChange={event => setStatus(event.target.value)}>
        {statuses.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
      </select>
    </label>
    <button disabled={saving}>{saving ? "Enregistrement..." : "Mettre à jour"}</button>
    {message && <p>{message}</p>}
  </form>;
}
