"use client";

import { FormEvent, useState } from "react";
import { api } from "@/lib/api/client";
import type { ApiResponse } from "@/types/api";

type SubmissionResult = {
  reference: string;
  status: string;
  message: string;
};

const documentOptions = [
  "Trois propositions de nom",
  "Liste des membres fondateurs",
  "Copies des pièces d’identité",
  "Adresse du siège",
  "Projet de statuts",
  "Capital prévu",
];

const initialForm = {
  cooperativeName: "",
  categoryName: "Agriculture & terroir",
  region: "Drâa-Tafilalet",
  province: "Ouarzazate",
  address: "",
  membersCount: "5",
  womenRate: "0",
  activityDescription: "",
  contactName: "",
  phone: "",
  email: "",
  documentsReady: [] as string[],
};

export function CooperativeRequestForm() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  function updateField(name: string, value: string) {
    setForm(current => ({ ...current, [name]: value }));
  }

  function toggleDocument(document: string) {
    setForm(current => ({
      ...current,
      documentsReady: current.documentsReady.includes(document)
        ? current.documentsReady.filter(item => item !== document)
        : [...current.documentsReady, document],
    }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await api.post<ApiResponse<SubmissionResult>>("/cooperative-requests", {
        ...form,
        membersCount: Number(form.membersCount),
        womenRate: Number(form.womenRate),
      });
      setResult(response.data);
      setForm(initialForm);
    } catch (exception) {
      setError(exception instanceof Error ? exception.message : "Impossible d’envoyer la demande.");
    } finally {
      setLoading(false);
    }
  }

  return <section className="request-form-section" id="demande">
    <div className="request-form-heading">
      <p>DEMANDE EN LIGNE</p>
      <h2>Déposez votre première demande de création.</h2>
      <span>Les informations sont enregistrées dans SQL Server et pourront être suivies depuis l’espace coopérative.</span>
    </div>

    <form className="request-form" onSubmit={submit}>
      <div className="form-panel">
        <h3>Informations de la coopérative</h3>
        <div className="form-grid">
          <label>Nom proposé<input value={form.cooperativeName} onChange={event => updateField("cooperativeName", event.target.value)} placeholder="Ex: Coopérative Atlas Bio" required /></label>
          <label>Secteur<select value={form.categoryName} onChange={event => updateField("categoryName", event.target.value)}><option>Agriculture & terroir</option><option>Artisanat</option><option>Services</option><option>Commerce solidaire</option><option>Multi-secteurs</option></select></label>
          <label>Région<input value={form.region} onChange={event => updateField("region", event.target.value)} required /></label>
          <label>Province<input value={form.province} onChange={event => updateField("province", event.target.value)} required /></label>
          <label className="wide">Adresse du siège<input value={form.address} onChange={event => updateField("address", event.target.value)} placeholder="Commune, quartier, adresse..." required /></label>
          <label>Nombre de membres<input type="number" min="5" value={form.membersCount} onChange={event => updateField("membersCount", event.target.value)} required /></label>
          <label>Taux de femmes (%)<input type="number" min="0" max="100" value={form.womenRate} onChange={event => updateField("womenRate", event.target.value)} required /></label>
          <label className="wide">Activité principale<textarea value={form.activityDescription} onChange={event => updateField("activityDescription", event.target.value)} placeholder="Décrivez les produits, services ou objectifs de la coopérative." /></label>
        </div>
      </div>

      <div className="form-panel">
        <h3>Contact responsable</h3>
        <div className="form-grid">
          <label>Nom complet<input value={form.contactName} onChange={event => updateField("contactName", event.target.value)} required /></label>
          <label>Téléphone<input value={form.phone} onChange={event => updateField("phone", event.target.value)} required /></label>
          <label className="wide">Email<input type="email" value={form.email} onChange={event => updateField("email", event.target.value)} placeholder="optionnel" /></label>
        </div>
      </div>

      <div className="form-panel">
        <h3>Documents déjà prêts</h3>
        <div className="document-options">
          {documentOptions.map(document => (
            <label key={document}>
              <input type="checkbox" checked={form.documentsReady.includes(document)} onChange={() => toggleDocument(document)} />
              <span>{document}</span>
            </label>
          ))}
        </div>
      </div>

      {error && <div className="form-error">{error}</div>}
      {result && <div className="form-success"><strong>{result.reference}</strong><span>{result.message}</span></div>}

      <div className="request-form-actions">
        <button type="submit" disabled={loading}>{loading ? "Envoi en cours..." : "Enregistrer ma demande"}</button>
        <a href="/dashboard">Voir mon espace</a>
      </div>
    </form>
  </section>;
}
