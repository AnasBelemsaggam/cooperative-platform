"use client";

import { useLanguage } from "@/features/i18n/use-language";
import type { RequestActivityLog } from "@/types/api";

const requestStatusLabels = {
  fr: { submitted: "Déposée", under_review: "En cours de vérification", documents_missing: "Documents incomplets", awaiting_correction: "En attente de correction", approved: "Approuvée", rejected: "Rejetée" },
  ar: { submitted: "مودعة", under_review: "قيد المراجعة", documents_missing: "وثائق ناقصة", awaiting_correction: "في انتظار التصحيح", approved: "مقبولة", rejected: "مرفوضة" },
};

const documentStatusLabels = {
  fr: { missing: "Manquant", received: "Reçu", valid: "Valide", needs_correction: "À corriger" },
  ar: { missing: "ناقص", received: "تم الاستلام", valid: "صالح", needs_correction: "يحتاج تصحيحاً" },
};

const documentLabels = {
  fr: {
    denomination_request: "Demande d’approbation de la dénomination",
    member_list: "Liste des membres fondateurs",
    identity_copies: "Copies des pièces d’identité",
    draft_statutes: "Projet de statuts",
    capital_certificate: "Certificat bancaire du capital",
    local_receipt: "Récépissé de dépôt local",
    registry_request: "Demande d’immatriculation",
  },
  ar: {
    denomination_request: "طلب الموافقة على التسمية",
    member_list: "لائحة الأعضاء المؤسسين",
    identity_copies: "نسخ بطائق التعريف",
    draft_statutes: "مشروع النظام الأساسي",
    capital_certificate: "شهادة بنكية لرأس المال",
    local_receipt: "وصل الإيداع المحلي",
    registry_request: "طلب التسجيل",
  },
};

function formatDate(value: string | null, isArabic: boolean) {
  if (!value) return "";
  return new Intl.DateTimeFormat(isArabic ? "ar-MA" : "fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function describe(log: RequestActivityLog, mode: "admin" | "user", language: "fr" | "ar") {
  const isArabic = language === "ar";
  if (log.action === "status_changed") {
    const next = requestStatusLabels[language][log.newValue as keyof typeof requestStatusLabels.fr] ?? log.newValue;
    return mode === "admin"
      ? (isArabic ? `تم تغيير الحالة إلى « ${next} »` : `Statut changé vers « ${next} »`)
      : (isArabic ? `طلبك الآن: ${next}.` : `Votre demande est maintenant : ${next}.`);
  }

  if (log.action === "document_status_changed") {
    const document = documentLabels[language][log.field as keyof typeof documentLabels.fr] ?? log.field ?? (isArabic ? "وثيقة" : "Document");
    const next = documentStatusLabels[language][log.newValue as keyof typeof documentStatusLabels.fr] ?? log.newValue;
    return mode === "admin"
      ? (isArabic ? `${document}: ${next}` : `${document} marqué : ${next}`)
      : `${document} : ${next}.`;
  }

  if (log.action === "document_uploaded") {
    const document = documentLabels[language][log.field as keyof typeof documentLabels.fr] ?? log.field ?? (isArabic ? "وثيقة" : "Document");
    return isArabic ? `تم رفع ${document}.` : `${document} téléversé.`;
  }

  return log.action;
}

export function RequestActivityTimeline({ logs, mode = "admin" }: { logs: RequestActivityLog[]; mode?: "admin" | "user" }) {
  const { language, isArabic } = useLanguage();
  const visibleLogs = mode === "user" ? logs.filter(log => log.note || log.action !== "document_status_changed" || log.newValue !== "valid") : logs;

  return <section className="review-card wide activity-timeline-card" id={mode === "user" ? "admin-messages" : undefined} dir={isArabic ? "rtl" : "ltr"}>
    <div className="document-admin-head">
      <div>
        <h2>{mode === "admin" ? (isArabic ? "سجل الملف" : "Historique du dossier") : (isArabic ? "رسائل الإدارة" : "Messages de l’administration")}</h2>
        <p>{mode === "admin" ? (isArabic ? "تتبع تغييرات الحالة والوثائق والملاحظات." : "Trace des changements de statut, documents et notes.") : (isArabic ? "تابع الملاحظات المهمة حول ملفك." : "Suivez les retours importants sur votre dossier.")}</p>
      </div>
      <strong>{visibleLogs.length}</strong>
    </div>
    <div className="activity-timeline">
      {visibleLogs.length === 0 && <p className="document-admin-message">{isArabic ? "لا توجد رسائل حالياً." : "Aucun message pour le moment."}</p>}
      {visibleLogs.map(log => <article key={log.id} className={`activity-log ${log.action}`}>
        <span />
        <div>
          <strong>{describe(log, mode, language)}</strong>
          <small>{formatDate(log.createdAt, isArabic)}{mode === "admin" && log.actorName ? ` · ${log.actorName}` : ""}</small>
          {log.note && <p>{log.note}</p>}
        </div>
      </article>)}
    </div>
  </section>;
}
