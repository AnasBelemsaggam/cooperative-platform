"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DeleteRequestButton } from "@/features/dashboard/components/delete-request-button";
import { DocumentChecklist } from "@/features/dashboard/components/document-checklist";
import { RequestActivityTimeline } from "@/features/dashboard/components/request-activity-timeline";
import { RequestStatusForm } from "@/features/dashboard/components/request-status-form";
import { LanguageToggle } from "@/features/i18n/language-toggle";
import { useLanguage } from "@/features/i18n/use-language";
import { api } from "@/lib/api/client";
import type { ApiResponse, CooperativeRequest, RequestActivityLog, RequestDocumentChecklist } from "@/types/api";

const statusLabels = {
  fr: {
    submitted: "Déposée",
    under_review: "En cours de vérification",
    documents_missing: "Documents incomplets",
    awaiting_correction: "En attente de correction",
    approved: "Approuvée",
    rejected: "Rejetée",
  },
  ar: {
    submitted: "مودعة",
    under_review: "قيد المراجعة",
    documents_missing: "وثائق ناقصة",
    awaiting_correction: "في انتظار التصحيح",
    approved: "مقبولة",
    rejected: "مرفوضة",
  },
};

const emptyChecklist: RequestDocumentChecklist = { items: [], progress: 0, complete: 0, total: 0 };

function formatDate(value: string | null | undefined, isArabic: boolean) {
  if (!value) return isArabic ? "غير محدد" : "Non renseignée";
  return new Intl.DateTimeFormat(isArabic ? "ar-MA" : "fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export function AdminRequestDetailsClient({ id }: { id: string }) {
  const { language, isArabic } = useLanguage();
  const [request, setRequest] = useState<CooperativeRequest | null>(null);
  const [checklist, setChecklist] = useState<RequestDocumentChecklist>(emptyChecklist);
  const [activity, setActivity] = useState<RequestActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    let active = true;

    Promise.all([
      api.get<ApiResponse<CooperativeRequest>>(`/cooperative-requests/${id}`),
      api.get<ApiResponse<RequestDocumentChecklist>>(`/cooperative-requests/${id}/documents`).catch(() => ({ data: emptyChecklist })),
      api.get<ApiResponse<RequestActivityLog[]>>(`/cooperative-requests/${id}/activity`).catch(() => ({ data: [] })),
    ])
      .then(([requestResponse, checklistResponse, activityResponse]) => {
        if (!active) return;
        setRequest(requestResponse.data);
        setChecklist(checklistResponse.data);
        setActivity(activityResponse.data);
      })
      .catch(() => {
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <div className="dashboard-loading">{isArabic ? "جاري تحميل الملف..." : "Chargement du dossier..."}</div>;
  }

  if (notFound || request === null) {
    return <div className="dashboard-loading">{isArabic ? "الطلب غير موجود." : "Demande introuvable."}</div>;
  }

  const payload = request.payload;
  const empty = isArabic ? "غير محدد" : "Non renseigné";
  const requestReference = payload?.reference ?? (isArabic ? "طلب إنشاء تعاونية" : "Demande de création");
  const workflow = [
    { key: "submitted", label: isArabic ? "إيداع الطلب" : "Dépôt" },
    { key: "under_review", label: isArabic ? "المراجعة" : "Vérification" },
    { key: "documents_missing", label: isArabic ? "الوثائق" : "Documents" },
    { key: "awaiting_correction", label: isArabic ? "التصحيح" : "Correction" },
    { key: "approved", label: isArabic ? "القرار" : "Décision" },
  ];
  const currentStep = request.status === "rejected"
    ? workflow.length - 1
    : Math.max(0, workflow.findIndex(step => step.key === request.status));
  const documentsToReview = checklist.items.filter(document => ["missing", "needs_correction"].includes(document.status));
  const refreshActivity = (updatedRequest?: CooperativeRequest) => {
    if (updatedRequest) setRequest(updatedRequest);
    api.get<ApiResponse<RequestActivityLog[]>>(`/cooperative-requests/${id}/activity`)
      .then(response => setActivity(response.data))
      .catch(() => setActivity([]));
  };

  async function exportRequest() {
    if (!request) return;
    setExporting(true);
    try {
      const filenameReference = (request.payload?.reference ?? `demande-${request.id}`).toLowerCase().replace(/[^a-z0-9-]+/g, "-");
      await api.download(`/admin/cooperative-requests/${request.id}/export`, `${filenameReference}.xlsx`);
    } finally {
      setExporting(false);
    }
  }

  return <div className="review-page" dir={isArabic ? "rtl" : "ltr"}>
    <header className="subpage-header">
      <Link href="/" className="subpage-brand" aria-label={isArabic ? "العودة إلى الصفحة الرئيسية" : "Retour à l’accueil"}><span className="brand-mark"><i/><i/><i/></span><strong>Taâwoun</strong></Link>
      <nav>
        <Link href="/dashboard" className="admin-dashboard-return">{isArabic ? "العودة إلى لوحة التحكم" : "Retour au tableau de bord"}</Link>
        <Link className="subpage-space" href="/documents">{isArabic ? "الوثائق المفيدة" : "Documents utiles"}</Link>
        <LanguageToggle className="subpage-language"/>
      </nav>
    </header>

    <main className="review-content">
      <section className="review-hero">
        <div>
          <p>{isArabic ? "مراجعة إدارية" : "REVUE ADMINISTRATIVE"}</p>
          <h1>{request.cooperativeName}</h1>
          <span>{requestReference} · {statusLabels[language][request.status as keyof typeof statusLabels.fr] ?? request.status} · {isArabic ? "تاريخ الإيداع" : "Dépôt"} : {formatDate(request.submittedAt, isArabic)}</span>
          <div className="review-hero-actions">
            <button className="export-excel-button review-export-button" type="button" onClick={() => void exportRequest()} disabled={exporting}>
              {exporting ? (isArabic ? "جاري التصدير..." : "Export...") : (isArabic ? "تصدير هذا الطلب" : "Exporter cette demande")}
            </button>
          </div>
        </div>
        <RequestStatusForm request={request} onUpdated={refreshActivity} />
      </section>

      <section className="review-workflow-card">
        <div>
          <h2>{isArabic ? "مسار المعالجة" : "Workflow administratif"}</h2>
          <p>{isArabic ? "يعرض المرحلة الحالية للملف والوثائق التي تحتاج إلى متابعة." : "Visualisez l’étape actuelle du dossier et les points à traiter."}</p>
        </div>
        <div className="workflow-steps">
          {workflow.map((step, index) => <span className={index <= currentStep || request.status === "approved" || request.status === "rejected" ? "done" : ""} key={step.key}><i>{index + 1}</i>{step.label}</span>)}
        </div>
        <aside>
          <strong>{documentsToReview.length}</strong>
          <span>{isArabic ? "وثائق تحتاج متابعة" : "document(s) à suivre"}</span>
        </aside>
      </section>

      <div className="review-grid">
        <section className="review-card">
          <h2>{isArabic ? "معلومات التعاونية" : "Informations coopérative"}</h2>
          <dl>
            <div><dt>{isArabic ? "الاسم" : "Nom"}</dt><dd>{request.cooperativeName}</dd></div>
            <div><dt>{isArabic ? "القطاع" : "Secteur"}</dt><dd>{payload?.categoryName ?? empty}</dd></div>
            <div><dt>{isArabic ? "الجهة" : "Région"}</dt><dd>{payload?.region ?? empty}</dd></div>
            <div><dt>{isArabic ? "الإقليم" : "Province"}</dt><dd>{payload?.province ?? empty}</dd></div>
            <div><dt>{isArabic ? "العنوان" : "Adresse"}</dt><dd>{request.address ?? empty}</dd></div>
            <div><dt>{isArabic ? "الأعضاء" : "Membres"}</dt><dd>{request.membersCount ?? 0}</dd></div>
            <div><dt>{isArabic ? "نسبة النساء" : "Taux femmes"}</dt><dd>{request.womenRate ?? 0}%</dd></div>
          </dl>
        </section>

        <section className="review-card">
          <h2>{isArabic ? "التواصل" : "Contact"}</h2>
          <dl>
            <div><dt>{isArabic ? "المسؤول" : "Responsable"}</dt><dd>{payload?.contactName ?? empty}</dd></div>
            <div><dt>{isArabic ? "الهاتف" : "Téléphone"}</dt><dd>{payload?.phone ?? empty}</dd></div>
            <div><dt>{isArabic ? "البريد الإلكتروني" : "Email"}</dt><dd>{payload?.email || empty}</dd></div>
            <div><dt>{isArabic ? "آخر مراجعة" : "Dernière revue"}</dt><dd>{formatDate(request.reviewedAt, isArabic)}</dd></div>
          </dl>
        </section>

        <section className="review-card wide">
          <h2>{isArabic ? "النشاط الرئيسي" : "Activité principale"}</h2>
          <p>{request.description || payload?.activityDescription || (isArabic ? "لا يوجد وصف." : "Aucune description fournie.")}</p>
        </section>

        <section className="review-card wide danger-zone">
          <div>
            <h2>{isArabic ? "حذف الملف" : "Suppression du dossier"}</h2>
            <p>{isArabic ? "هذا الإجراء يحذف الطلب والوثائق المرتبطة به." : "Cette action supprime la demande et ses documents associés."}</p>
          </div>
          <DeleteRequestButton requestId={request.id} redirectTo="/dashboard" />
        </section>

        <DocumentChecklist requestId={request.id} checklist={checklist} onChanged={refreshActivity} />
        <RequestActivityTimeline logs={activity} />
      </div>
    </main>
  </div>;
}
