import { notFound } from "next/navigation";
import { DocumentChecklist } from "@/features/dashboard/components/document-checklist";
import { RequestStatusForm } from "@/features/dashboard/components/request-status-form";
import { api } from "@/lib/api/client";
import type { ApiResponse, CooperativeRequest, RequestDocumentChecklist } from "@/types/api";

const statusLabels: Record<string, string> = {
  submitted: "Déposée",
  under_review: "En traitement",
  approved: "Approuvée",
  rejected: "Rejetée",
};

const emptyChecklist: RequestDocumentChecklist = {
  items: [],
  progress: 0,
  complete: 0,
  total: 0,
};

function formatDate(value?: string | null) {
  if (!value) return "Non renseignée";
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

async function getRequest(id: string): Promise<CooperativeRequest | null> {
  try {
    const response = await api.get<ApiResponse<CooperativeRequest>>(`/cooperative-requests/${id}`);
    return response.data;
  } catch {
    return null;
  }
}

async function getChecklist(id: string): Promise<RequestDocumentChecklist> {
  try {
    const response = await api.get<ApiResponse<RequestDocumentChecklist>>(`/cooperative-requests/${id}/documents`);
    return response.data;
  } catch {
    return emptyChecklist;
  }
}

export default async function RequestDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [request, checklist] = await Promise.all([getRequest(id), getChecklist(id)]);

  if (!request) notFound();

  const payload = request.payload;

  return <div className="review-page">
    <header className="subpage-header">
      <a href="/dashboard" className="subpage-brand"><span>ت</span><strong>Taâwoun</strong></a>
      <nav><a href="/dashboard">Tableau de bord</a><a href="/creer">Nouvelle demande</a><a className="subpage-space" href="/ressources">Documents</a></nav>
    </header>

    <main className="review-content">
      <section className="review-hero">
        <div>
          <p>REVUE ADMINISTRATIVE</p>
          <h1>{request.cooperativeName}</h1>
          <span>Demande #{request.id} · {statusLabels[request.status] ?? request.status} · déposée le {formatDate(request.submittedAt)}</span>
        </div>
        <RequestStatusForm request={request} />
      </section>

      <div className="review-grid">
        <section className="review-card">
          <h2>Informations coopérative</h2>
          <dl>
            <div><dt>Nom</dt><dd>{request.cooperativeName}</dd></div>
            <div><dt>Secteur</dt><dd>{payload?.categoryName ?? "Non renseigné"}</dd></div>
            <div><dt>Région</dt><dd>{payload?.region ?? "Non renseignée"}</dd></div>
            <div><dt>Province</dt><dd>{payload?.province ?? "Non renseignée"}</dd></div>
            <div><dt>Adresse</dt><dd>{request.address ?? "Non renseignée"}</dd></div>
            <div><dt>Membres</dt><dd>{request.membersCount ?? 0}</dd></div>
            <div><dt>Taux femmes</dt><dd>{request.womenRate ?? 0}%</dd></div>
          </dl>
        </section>

        <section className="review-card">
          <h2>Contact</h2>
          <dl>
            <div><dt>Responsable</dt><dd>{payload?.contactName ?? "Non renseigné"}</dd></div>
            <div><dt>Téléphone</dt><dd>{payload?.phone ?? "Non renseigné"}</dd></div>
            <div><dt>Email</dt><dd>{payload?.email || "Non renseigné"}</dd></div>
            <div><dt>Dernière revue</dt><dd>{formatDate(request.reviewedAt)}</dd></div>
          </dl>
        </section>

        <section className="review-card wide">
          <h2>Activité principale</h2>
          <p>{request.description || payload?.activityDescription || "Aucune description fournie."}</p>
        </section>

        <DocumentChecklist requestId={request.id} checklist={checklist} />
      </div>
    </main>
  </div>;
}
