"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { RoleGate } from "@/features/auth/role-gate";
import { logout, readUser } from "@/features/auth/auth-session";
import { DocumentChecklist, requestDocumentLabel } from "@/features/dashboard/components/document-checklist";
import { RequestActivityTimeline } from "@/features/dashboard/components/request-activity-timeline";
import { CooperativeNotificationBell } from "@/features/portal/components/cooperative-notification-bell";
import { LanguageToggle } from "@/features/i18n/language-toggle";
import { useLanguage } from "@/features/i18n/use-language";
import { api } from "@/lib/api/client";
import type { ApiResponse, AuthUser, CooperativeRequest, RequestActivityLog, RequestDocumentChecklist } from "@/types/api";

const emptyChecklist: RequestDocumentChecklist = { items: [], progress: 0, complete: 0, total: 0 };

const emptyForm = {
  cooperativeName: "",
  categoryName: "Agriculture & terroir",
  region: "Drâa-Tafilalet",
  province: "Ouarzazate",
  communeRurale: "",
  creationDate: "",
  address: "",
  membersCount: "5",
  womenRate: "0",
  onssaApproval: "",
  benefitedEquipment: "",
  equipmentNeeds: "",
  organism: "",
  activityDescription: "",
  contactName: "",
  phone: "",
  email: "",
  documentsReady: [] as string[],
};

const statusLabels = {
  fr: {
    draft: "Brouillon",
    submitted: "Déposée",
    under_review: "En cours de vérification",
    documents_missing: "Documents incomplets",
    awaiting_correction: "En attente de correction",
    approved: "Approuvée",
    rejected: "Rejetée",
  },
  ar: {
    draft: "مسودة",
    submitted: "مودعة",
    under_review: "قيد المراجعة",
    documents_missing: "وثائق ناقصة",
    awaiting_correction: "في انتظار التصحيح",
    approved: "مقبولة",
    rejected: "مرفوضة",
  },
};

function formFromRequest(request: CooperativeRequest, user: AuthUser | null) {
  return {
    cooperativeName: request.cooperativeName ?? "",
    categoryName: request.payload?.categoryName ?? "Agriculture & terroir",
    region: request.payload?.region ?? "Drâa-Tafilalet",
    province: request.payload?.province ?? "Ouarzazate",
    communeRurale: request.payload?.communeRurale ?? "",
    creationDate: request.payload?.creationDate ?? "",
    address: request.address ?? "",
    membersCount: String(request.membersCount ?? 5),
    womenRate: String(request.womenRate ?? 0),
    onssaApproval: request.payload?.onssaApproval ?? "",
    benefitedEquipment: request.payload?.benefitedEquipment ?? "",
    equipmentNeeds: request.payload?.equipmentNeeds ?? "",
    organism: request.payload?.organism ?? "",
    activityDescription: request.payload?.activityDescription ?? request.description ?? "",
    contactName: request.payload?.contactName || user?.fullName || "",
    phone: request.payload?.phone || user?.phone || "",
    email: request.payload?.email || user?.email || "",
    documentsReady: request.payload?.documentsReady ?? [],
  };
}

function requestReference(request: CooperativeRequest, isArabic: boolean) {
  return request.payload?.reference ?? (isArabic ? "المرجع غير متوفر" : "Référence indisponible");
}

function MyFolderContent() {
  const { language, isArabic } = useLanguage();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [requests, setRequests] = useState<CooperativeRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<CooperativeRequest | null>(null);
  const [checklist, setChecklist] = useState<RequestDocumentChecklist>(emptyChecklist);
  const [activity, setActivity] = useState<RequestActivityLog[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    setUser(readUser());
    api.get<ApiResponse<CooperativeRequest[]>>("/me/cooperative-requests")
      .then(response => {
        setRequests(response.data);
        const requestedId = Number(new URLSearchParams(window.location.search).get("request"));
        setSelectedRequest(response.data.find(request => request.id === requestedId) ?? response.data[0] ?? null);
      })
      .catch(() => setRequests([]));
  }, []);

  useEffect(() => {
    if (!selectedRequest) {
      setChecklist(emptyChecklist);
      setActivity([]);
      setForm({ ...emptyForm, contactName: user?.fullName ?? "", phone: user?.phone ?? "", email: user?.email ?? "" });
      return;
    }

    setForm(formFromRequest(selectedRequest, user));
    setMessage(null);

    api.get<ApiResponse<RequestDocumentChecklist>>(`/cooperative-requests/${selectedRequest.id}/documents`)
      .then(response => setChecklist(response.data))
      .catch(() => setChecklist(emptyChecklist));

    api.get<ApiResponse<RequestActivityLog[]>>(`/cooperative-requests/${selectedRequest.id}/activity`)
      .then(response => setActivity(response.data))
      .catch(() => setActivity([]));
  }, [selectedRequest, user]);

  const selectedStatus = useMemo(() => {
    if (!selectedRequest) return "";
    return statusLabels[language][selectedRequest.status as keyof typeof statusLabels.fr] ?? selectedRequest.status;
  }, [language, selectedRequest]);

  const userWorkflow = [
    { key: "submitted", label: isArabic ? "تم الإيداع" : "Demande déposée" },
    { key: "under_review", label: isArabic ? "قيد المراجعة" : "En vérification" },
    { key: "documents_missing", label: isArabic ? "وثائق مطلوبة" : "Documents à compléter" },
    { key: "awaiting_correction", label: isArabic ? "تصحيح" : "Correction" },
    { key: "approved", label: isArabic ? "مقبولة" : "Approuvée" },
  ];
  const userCurrentStep = selectedRequest?.status === "rejected"
    ? userWorkflow.length - 1
    : selectedRequest ? Math.max(0, userWorkflow.findIndex(step => step.key === selectedRequest.status)) : 0;
  const documentsToComplete = checklist.items.filter(document => ["missing", "needs_correction"].includes(document.status));
  const latestAdminNote = activity.find(log => log.actorRole === "admin" && Boolean(log.note?.trim()))?.note ?? null;
  const nextAction = useMemo(() => {
    if (!selectedRequest) return null;

    if (selectedRequest.status === "approved") {
      return {
        title: isArabic ? "تم قبول طلبك" : "Votre demande est approuvée",
        description: isArabic ? "لا يلزمك أي إجراء حالياً. احتفظ بمرجع الطلب للمراسلات القادمة." : "Aucune action n’est nécessaire pour le moment. Conservez la référence pour vos prochains échanges.",
        label: null,
        href: null,
        tone: "success",
      };
    }

    if (selectedRequest.status === "rejected") {
      return {
        title: isArabic ? "راجع قرار الإدارة" : "Consultez la décision de l’administration",
        description: isArabic ? "اقرأ آخر رسالة إدارية لمعرفة سبب القرار والخطوة الممكنة." : "Consultez le dernier message administratif pour comprendre la décision et la suite possible.",
        label: isArabic ? "عرض رسائل الإدارة" : "Voir les messages",
        href: "#admin-messages",
        tone: "danger",
      };
    }

    if (documentsToComplete.length > 0) {
      return {
        title: isArabic ? "أكمل الوثائق المطلوبة" : "Complétez les documents demandés",
        description: isArabic
          ? `بقيت ${documentsToComplete.length} وثيقة ناقصة أو تحتاج إلى التصحيح. ارفع الملفات الصحيحة لمواصلة معالجة طلبك.`
          : `${documentsToComplete.length} document(s) sont manquants ou à corriger. Téléversez les bons fichiers pour poursuivre le traitement.`,
        label: isArabic ? "رفع الوثائق" : "Téléverser les documents",
        href: "#documents-upload",
        tone: "warning",
      };
    }

    if (selectedRequest.status === "draft") {
      return {
        title: isArabic ? "أكمل معلومات طلبك" : "Complétez votre demande",
        description: isArabic ? "راجع المعلومات ثم احفظ التعديلات لإكمال الملف." : "Vérifiez les informations puis enregistrez vos modifications pour compléter le dossier.",
        label: isArabic ? "تعديل المعلومات" : "Modifier les informations",
        href: "#request-edit",
        tone: "warning",
      };
    }

    return {
      title: isArabic ? "طلبك قيد المعالجة" : "Votre demande est en cours de traitement",
      description: isArabic ? "لا يلزمك أي إجراء حالياً. ستظهر هنا أي وثيقة أو تصحيح تطلبه الإدارة." : "Aucune action n’est nécessaire actuellement. Toute demande de document ou de correction apparaîtra ici.",
      label: isArabic ? "عرض رسائل الإدارة" : "Voir les messages",
      href: "#admin-messages",
      tone: "neutral",
    };
  }, [documentsToComplete.length, isArabic, selectedRequest]);

  function refreshRequestDetails() {
    if (!selectedRequest) return;
    api.get<ApiResponse<RequestDocumentChecklist>>(`/cooperative-requests/${selectedRequest.id}/documents`)
      .then(response => setChecklist(response.data))
      .catch(() => setChecklist(emptyChecklist));
    api.get<ApiResponse<RequestActivityLog[]>>(`/cooperative-requests/${selectedRequest.id}/activity`)
      .then(response => setActivity(response.data))
      .catch(() => setActivity([]));
  }

  function updateField(name: string, value: string) {
    setForm(current => ({ ...current, [name]: value }));
  }

  async function updateRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedRequest) return;

    setSaving(true);
    setMessage(null);

    try {
      const response = await api.put<ApiResponse<CooperativeRequest>>(`/cooperative-requests/${selectedRequest.id}`, {
        ...form,
        membersCount: Number(form.membersCount),
        womenRate: Number(form.womenRate),
      });

      setSelectedRequest(response.data);
      setRequests(current => current.map(request => request.id === response.data.id ? response.data : request));
      setForm(formFromRequest(response.data, user));
      setMessage(isArabic ? "تم تحديث الطلب." : "Demande mise à jour.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : isArabic ? "تعذر تحديث الطلب." : "Impossible de mettre à jour la demande.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteSelectedRequest() {
    if (!selectedRequest) return;
    const confirmed = window.confirm(isArabic ? "هل تريد حذف هذا الطلب؟" : "Confirmer la suppression de cette demande ?");
    if (!confirmed) return;

    setSaving(true);
    setMessage(null);

    try {
      await api.delete(`/cooperative-requests/${selectedRequest.id}`);
      const remaining = requests.filter(request => request.id !== selectedRequest.id);
      setRequests(remaining);
      setSelectedRequest(remaining[0] ?? null);
      setMessage(isArabic ? "تم حذف الطلب." : "Demande supprimée.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : isArabic ? "تعذر حذف الطلب." : "Impossible de supprimer la demande.");
    } finally {
      setSaving(false);
    }
  }

  return <div className="my-folder-page" dir={isArabic ? "rtl" : "ltr"}>
    <header className="subpage-header">
      <a href="/" className="subpage-brand"><span className="brand-mark"><i/><i/><i/></span><strong>Taâwoun</strong></a>
      <nav>
        <a href="/creer">{isArabic ? "إنشاء طلب" : "Créer une demande"}</a>
        <a href="/profil">{isArabic ? "حسابي" : "Mon profil"}</a>
        <a href="/documents">{isArabic ? "الوثائق المفيدة" : "Documents utiles"}</a>
        <CooperativeNotificationBell />
        <LanguageToggle className="subpage-language"/>
        <button className="logout-link" onClick={logout}>{isArabic ? "تسجيل الخروج" : "Déconnexion"}</button>
      </nav>
    </header>

    <main className="my-folder-content">
      <section className="my-folder-hero">
        <p>{isArabic ? "ملفي" : "MON DOSSIER"}</p>
        <h1>{isArabic ? `مرحبا ${user?.fullName ?? "بك"}.` : `Bonjour ${user?.fullName ?? "coopérative"}.`}</h1>
        <span>{isArabic ? "تابع طلباتك، عدّل المعلومات عند الحاجة، وارفع الوثائق الناقصة." : "Retrouvez vos demandes, modifiez les informations si nécessaire et téléversez les documents manquants."}</span>
      </section>

      <section className="review-card wide">
        <div className="document-admin-head">
          <div>
            <h2>{isArabic ? "طلباتي" : "Mes demandes"}</h2>
            <p>{isArabic ? "اختر طلبا لعرض التفاصيل والوثائق." : "Sélectionnez une demande pour consulter les détails et les documents."}</p>
          </div>
          <a className="document-open-link" href="/creer">{isArabic ? "طلب جديد" : "Nouvelle demande"}</a>
        </div>
        <div className="my-request-list">
          {requests.length === 0 && <p>{isArabic ? "لا يوجد طلب مرتبط بهذا الحساب. أنشئ طلبا وأنت متصل بهذا الحساب." : "Aucune demande liée à ce compte. Créez une demande pendant que vous êtes connecté avec ce compte coopératif."}</p>}
          {requests.map(request => <button className={selectedRequest?.id === request.id ? "active" : ""} type="button" onClick={() => setSelectedRequest(request)} key={request.id}>
            <span><strong>{request.cooperativeName}</strong><small>{requestReference(request, isArabic)}</small></span>
            <span>{statusLabels[language][request.status as keyof typeof statusLabels.fr] ?? request.status} · {request.membersCount ?? 0} {isArabic ? "عضو" : "membres"}</span>
          </button>)}
        </div>
      </section>

      {selectedRequest && nextAction && <section className={`my-request-summary ${nextAction.tone}`} id="request-summary">
        <div className="my-request-reference">
          <span>{isArabic ? "مرجع الطلب" : "Référence du dossier"}</span>
          <strong dir="ltr">{requestReference(selectedRequest, isArabic)}</strong>
          <em>{selectedStatus}</em>
        </div>
        <div className="my-next-action">
          <span>{isArabic ? "الخطوة التالية" : "PROCHAINE ÉTAPE"}</span>
          <h2>{nextAction.title}</h2>
          <p>{nextAction.description}</p>
          {documentsToComplete.length > 0 && <div className="my-summary-documents">
            {documentsToComplete.slice(0, 3).map(document => <span key={document.code}>{requestDocumentLabel(document.code, isArabic)}</span>)}
            {documentsToComplete.length > 3 && <span>+{documentsToComplete.length - 3}</span>}
          </div>}
          {latestAdminNote && <blockquote><strong>{isArabic ? "آخر رسالة من الإدارة" : "Dernier message de l’administration"}</strong>{latestAdminNote}</blockquote>}
        </div>
        {nextAction.href && nextAction.label && <a href={nextAction.href}>{nextAction.label}</a>}
      </section>}

      {selectedRequest && <form className="review-card wide my-edit-form" id="request-edit" onSubmit={updateRequest}>
        <div className="document-admin-head">
          <div>
            <h2>{isArabic ? "تعديل الطلب" : "Modifier la demande"}</h2>
            <p>{isArabic ? "صحح معلومات ملفك قبل أو أثناء المراجعة الإدارية." : "Corrigez les informations de votre dossier avant ou pendant la revue administrative."}</p>
          </div>
          <strong>{selectedStatus}</strong>
        </div>
        <div className="form-grid">
          <label>{isArabic ? "الاسم المقترح" : "Nom proposé"}<input value={form.cooperativeName} onChange={event => updateField("cooperativeName", event.target.value)} required /></label>
          <label>{isArabic ? "القطاع" : "Secteur"}<select value={form.categoryName} onChange={event => updateField("categoryName", event.target.value)}><option>Agriculture & terroir</option><option>Artisanat</option><option>Services</option><option>Commerce solidaire</option><option>Multi-secteurs</option></select></label>
          <label>{isArabic ? "الجهة" : "Région"}<input value={form.region} onChange={event => updateField("region", event.target.value)} required /></label>
          <label>{isArabic ? "الإقليم" : "Province"}<input value={form.province} onChange={event => updateField("province", event.target.value)} required /></label>
          <label>{isArabic ? "الجماعة القروية" : "Commune rurale"}<input value={form.communeRurale} onChange={event => updateField("communeRurale", event.target.value)} /></label>
          <label>{isArabic ? "تاريخ الإنشاء" : "Date de création"}<input type="date" value={form.creationDate} onChange={event => updateField("creationDate", event.target.value)} /></label>
          <label className="wide">{isArabic ? "عنوان المقر" : "Adresse du siège"}<input value={form.address} onChange={event => updateField("address", event.target.value)} required /></label>
          <label>{isArabic ? "عدد الأعضاء" : "Nombre de membres"}<input type="number" step="1" min="5" value={form.membersCount} onWheel={event => event.currentTarget.blur()} onChange={event => updateField("membersCount", event.target.value)} required /></label>
          <label>{isArabic ? "نسبة النساء (%)" : "Taux de femmes (%)"}<input type="number" step="1" min="0" max="100" value={form.womenRate} onWheel={event => event.currentTarget.blur()} onChange={event => updateField("womenRate", event.target.value)} required /></label>
          <label>{isArabic ? "اعتماد ONSSA" : "Agrément ONSSA"}<select value={form.onssaApproval} onChange={event => updateField("onssaApproval", event.target.value)}><option value="">{isArabic ? "غير محدد" : "Non renseigné"}</option><option>Oui</option><option>Non</option></select></label>
          <label>{isArabic ? "استفادت من تجهيزات؟" : "A déjà bénéficié du matériel ?"}<select value={form.benefitedEquipment} onChange={event => updateField("benefitedEquipment", event.target.value)}><option value="">{isArabic ? "غير محدد" : "Non renseigné"}</option><option>Oui</option><option>Non</option></select></label>
          <label>{isArabic ? "المنظمة / الشريك" : "Organisme"}<input value={form.organism} onChange={event => updateField("organism", event.target.value)} /></label>
          <label className="wide">{isArabic ? "الحاجيات في التجهيز أو تهيئة المقر" : "Besoin en matériels et aménagement"}<textarea value={form.equipmentNeeds} onChange={event => updateField("equipmentNeeds", event.target.value)} /></label>
          <label className="wide">{isArabic ? "النشاط الرئيسي" : "Activité principale"}<textarea value={form.activityDescription} onChange={event => updateField("activityDescription", event.target.value)} /></label>
          <label>{isArabic ? "الاسم الكامل" : "Nom complet"}<input value={form.contactName} onChange={event => updateField("contactName", event.target.value)} required /></label>
          <label>{isArabic ? "الهاتف" : "Téléphone"}<input value={form.phone} onChange={event => updateField("phone", event.target.value)} required /></label>
          <label className="wide">{isArabic ? "البريد الإلكتروني" : "Email"}<input type="email" value={form.email} onChange={event => updateField("email", event.target.value)} /></label>
        </div>
        {message && <p className="document-admin-message">{message}</p>}
        <div className="request-form-actions my-edit-actions">
          <button className="danger-button" type="button" disabled={saving} onClick={deleteSelectedRequest}>{isArabic ? "حذف الطلب" : "Supprimer la demande"}</button>
          <button type="submit" disabled={saving}>{saving ? (isArabic ? "جاري الحفظ..." : "Enregistrement...") : (isArabic ? "حفظ التعديلات" : "Enregistrer les modifications")}</button>
        </div>
      </form>}

      {selectedRequest && <section className="review-workflow-card user-workflow-card">
        <div>
          <h2>{isArabic ? "تقدم الملف" : "Avancement du dossier"}</h2>
          <p>{isArabic ? "تابع المرحلة الحالية وما يجب إكماله." : "Suivez l’étape actuelle et ce qu’il reste à compléter."}</p>
        </div>
        <div className="workflow-steps">
          {userWorkflow.map((step, index) => <span className={index <= userCurrentStep || selectedRequest.status === "approved" || selectedRequest.status === "rejected" ? "done" : ""} key={step.key}><i>{index + 1}</i>{step.label}</span>)}
        </div>
        <aside>
          <strong>{documentsToComplete.length}</strong>
          <span>{isArabic ? "وثائق ناقصة أو للتصحيح" : "document(s) à compléter"}</span>
        </aside>
      </section>}
      {selectedRequest && documentsToComplete.length > 0 && <section className="review-card wide missing-docs-card">
        <div className="document-admin-head">
          <div>
            <h2>{isArabic ? "ما الذي يجب إكماله؟" : "À compléter maintenant"}</h2>
            <p>{isArabic ? "هذه الوثائق ناقصة أو تحتاج تصحيحا قبل مواصلة المعالجة." : "Ces documents sont manquants ou doivent être corrigés avant la suite du traitement."}</p>
          </div>
        </div>
        <div className="missing-doc-list">
          {documentsToComplete.map(document => <span key={document.code}>{requestDocumentLabel(document.code, isArabic)}</span>)}
        </div>
      </section>}
      {selectedRequest && <div id="documents-upload"><DocumentChecklist requestId={selectedRequest.id} checklist={checklist} mode="user" onChanged={refreshRequestDetails} /></div>}
      {selectedRequest && <RequestActivityTimeline logs={activity} mode="user" />}
    </main>
  </div>;
}

export default function MyFolderPage() {
  return <RoleGate role="cooperative"><MyFolderContent /></RoleGate>;
}
