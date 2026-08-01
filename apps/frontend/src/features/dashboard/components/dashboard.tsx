"use client";

import { FormEvent, useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { LogoutButton } from "@/features/auth/logout-button";
import { readUser } from "@/features/auth/auth-session";
import { LanguageToggle } from "@/features/i18n/language-toggle";
import { useLanguage } from "@/features/i18n/use-language";
import { api } from "@/lib/api/client";
import type { ApiResponse, AuthUser, CooperativeRequest, Exhibition, OfficialDocument, RequestActivityLog } from "@/types/api";

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    home: <><path d="M3 11 12 3l9 8"/><path d="M5.5 9.5V21h13V9.5M9 21v-7h6v7"/></>,
    members: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></>,
    wallet: <><path d="M20 7V5a2 2 0 0 0-2-2H5a3 3 0 0 0 0 6h15v12H5a3 3 0 0 1-3-3V6"/><path d="M16 14h2"/></>,
    projects: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 17.5h7M17.5 14v7"/></>,
    chart: <><path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/></>,
    report: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19 15a2 2 2 0 0 0 .4 2l-2.5 2.5a2 2 0 0 0-2-.4 2 2 0 0 0-1 1.7V21h-4v-.2A2 2 0 0 0 9 19.1a2 2 0 0 0-2 .4L4.5 17a2 2 0 0 0 .4-2 2 2 0 0 0-1.7-1H3v-4h.2A2 2 0 0 0 4.9 9a2 2 0 0 0-.4-2L7 4.5a2 2 0 0 0 2 .4A2 2 0 0 0 10 3.2V3h4v.2A2 2 0 0 0 15 4.9a2 2 0 0 0 2-.4L19.5 7a2 2 0 0 0-.4 2 2 2 0 0 0 1.7 1h.2v4h-.2A2 2 0 0 0 19 15z"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    arrow: <path d="m9 18 6-6-6-6"/>,
    dots: <><circle cx="5" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1" fill="currentColor" stroke="none"/></>,
  };

  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

const statusCopies = {
  fr: {
    draft: { label: "Brouillon", progress: 15, color: "#9aa7a2" },
    submitted: { label: "Déposée", progress: 35, color: "#e9804b" },
    under_review: { label: "En vérification", progress: 68, color: "#e3ad42" },
    documents_missing: { label: "Documents incomplets", progress: 55, color: "#c77738" },
    awaiting_correction: { label: "À corriger", progress: 62, color: "#c77738" },
    approved: { label: "Approuvée", progress: 100, color: "#3d806d" },
    rejected: { label: "Rejetée", progress: 45, color: "#b95847" },
  },
  ar: {
    draft: { label: "مسودة", progress: 15, color: "#9aa7a2" },
    submitted: { label: "مودعة", progress: 35, color: "#e9804b" },
    under_review: { label: "قيد المراجعة", progress: 68, color: "#e3ad42" },
    documents_missing: { label: "وثائق ناقصة", progress: 55, color: "#c77738" },
    awaiting_correction: { label: "في انتظار التصحيح", progress: 62, color: "#c77738" },
    approved: { label: "مقبولة", progress: 100, color: "#3d806d" },
    rejected: { label: "مرفوضة", progress: 45, color: "#b95847" },
  },
};

const filterCopies = {
  fr: [["all", "Tous les statuts"], ["submitted", "Déposées"], ["under_review", "En vérification"], ["documents_missing", "Documents incomplets"], ["awaiting_correction", "En correction"], ["approved", "Approuvées"], ["rejected", "Rejetées"]],
  ar: [["all", "كل الحالات"], ["submitted", "مودعة"], ["under_review", "قيد المراجعة"], ["documents_missing", "وثائق ناقصة"], ["awaiting_correction", "في التصحيح"], ["approved", "مقبولة"], ["rejected", "مرفوضة"]],
};

function initials(name: string) {
  return name.split(" ").filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "CO";
}

function requestReference(request: CooperativeRequest) {
  return request.payload?.reference ?? `COOP-${String(request.cooperativeId).padStart(4, "0")}`;
}

function formatDate(value: string | null, isArabic = false) {
  if (!value) return isArabic ? "غير مودعة" : "Non déposée";
  return new Intl.DateTimeFormat(isArabic ? "ar-MA" : "fr-FR", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));
}

function formatNotificationDate(value: string | null, isArabic = false) {
  if (!value) return "";
  return new Intl.DateTimeFormat(isArabic ? "ar-MA" : "fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}

function notificationText(notification: RequestActivityLog, isArabic: boolean) {
  const name = notification.cooperativeName ?? (isArabic ? "ملف" : "Un dossier");
  if (notification.action === "document_uploaded") return isArabic ? `${name} أضاف وثيقة.` : `${name} a ajouté un document.`;
  if (notification.action === "document_status_changed") return isArabic ? `${name}: تم تحديث وثيقة.` : `${name} : document mis à jour.`;
  if (notification.action === "status_changed") return isArabic ? `${name}: تم تحديث الحالة.` : `${name} : statut mis à jour.`;
  return isArabic ? `${name}: نشاط جديد.` : `${name} : nouvelle activité.`;
}

function Sidebar({ total, open, onClose }: { total: number; open: boolean; onClose: () => void }) {
  const { isArabic } = useLanguage();
  const links = [
    ["home", isArabic ? "لوحة التحكم" : "Tableau de bord", "/dashboard"],
    ["report", isArabic ? "الطلبات" : "Demandes", "#demandes"],
    ["members", isArabic ? "التعاونيات" : "Coopératives", "#cooperatives"],
    ["projects", isArabic ? "الوثائق" : "Documents", "#documents"],
    ["chart", isArabic ? "الإحصائيات" : "Statistiques", "#statistiques"],
  ];

  return <aside className={`sidebar ${open ? "mobile-open" : ""}`} dir={isArabic ? "rtl" : "ltr"} aria-label={isArabic ? "قائمة الإدارة" : "Menu d’administration"}>
    <div className="sidebar-head">
      <Link className="brand" href="/" onClick={onClose}><span className="brand-mark"><i/><i/><i/></span>Taâwoun</Link>
      <button className="sidebar-mobile-close" type="button" onClick={onClose} aria-label={isArabic ? "إغلاق القائمة" : "Fermer le menu"}>×</button>
    </div>
    <nav>
      <p className="nav-label">{isArabic ? "فضاء الإدارة" : "Espace admin"}</p>
      {links.map(([icon, label, href], index) => <Link className={`nav-link ${index === 0 ? "active" : ""}`} href={href} key={label} onClick={onClose}><Icon name={icon}/>{label}{href === "#demandes" && <b>{total}</b>}</Link>)}
      <p className="nav-label second">{isArabic ? "التدبير" : "Gestion"}</p>
      <Link className="nav-link" href="/dashboard/expositions" onClick={onClose}><Icon name="settings"/>{isArabic ? "إدارة المعارض" : "Gérer expositions"}</Link>
      <Link className="nav-link" href="/dashboard/documents" onClick={onClose}><Icon name="report"/>{isArabic ? "إدارة الوثائق" : "Gérer documents"}</Link>
      <Link className="nav-link" href="/dashboard/administrateurs" onClick={onClose}><Icon name="members"/>{isArabic ? "المسؤولون" : "Administrateurs"}</Link>
      <Link className="nav-link" href="/dashboard/notifications" onClick={onClose}><Icon name="bell"/>{isArabic ? "الإشعارات" : "Notifications"}</Link>
    </nav>
    <div className="help-card"><span>✦</span><strong>{isArabic ? "مساعدة إدارية" : "Aide administrative"}</strong><p>{isArabic ? "راجع الأدلة الرسمية والوثائق المرجعية." : "Consultez les guides officiels et les documents de référence."}</p><a href="/documents">{isArabic ? "فتح الوثائق" : "Ouvrir les documents"} <Icon name="arrow" size={14}/></a></div>
    <div className="user-card"><span className="avatar dark">AD</span><span><strong>{isArabic ? "مسؤول" : "Administrateur"}</strong><small>{isArabic ? "تتبع الطلبات" : "Suivi des demandes"}</small></span><Icon name="dots"/></div>
  </aside>;
}

function SmartNotificationBell({ notifications }: { notifications: RequestActivityLog[] }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(notifications);
  const { isArabic } = useLanguage();

  useEffect(() => setItems(notifications), [notifications]);

  async function markAsRead(id: number) {
    if (items.find(notification => notification.id === id)?.isRead) return;
    setItems(current => current.map(notification => notification.id === id ? { ...notification, isRead: true } : notification));
    try {
      await api.put(`/admin/notifications/${id}/read`, {});
    } catch {
      setItems(current => current.map(notification => notification.id === id ? { ...notification, isRead: false } : notification));
    }
  }

  async function markAllAsRead() {
    const previous = items;
    setItems(current => current.map(notification => ({ ...notification, isRead: true })));
    try {
      await api.put("/admin/notifications/read-all", {});
    } catch {
      setItems(previous);
    }
  }

  const unread = items.filter(notification => !notification.isRead);

  return <div className="notification-wrap">
    <button className="icon-button notification-button" type="button" aria-label="Notifications" onClick={() => setOpen(current => !current)}>
      <Icon name="bell"/>
      {unread.length > 0 && <i />}
      {unread.length > 0 && <b>{unread.length > 9 ? "9+" : unread.length}</b>}
    </button>
    {open && <div className="notification-menu smart-notification-menu">
      <div className="notification-menu-head">
        <strong>{isArabic ? "الإشعارات" : "Notifications"}</strong>
        <button type="button" onClick={() => void markAllAsRead()} disabled={unread.length === 0}>{isArabic ? "تحديد الكل كمقروء" : "Tout marquer lu"}</button>
      </div>
      <div className="notification-list">
        {unread.length === 0 && <p>{isArabic ? "لا توجد إشعارات جديدة حاليا." : "Aucune nouvelle notification."}</p>}
        {unread.map(notification => <Link className="notification-unread" href={`/dashboard/demandes/${notification.requestId}`} key={notification.id} onClick={() => void markAsRead(notification.id)}>
          <span>{initials(notification.cooperativeName ?? "Dossier")}</span>
          <div><strong>{notificationText(notification, isArabic)}</strong>{notification.note && <small>{notification.note}</small>}<em>{formatNotificationDate(notification.createdAt, isArabic)} {isArabic ? "· جديد" : "· nouveau"}</em></div>
        </Link>)}
      </div>
    </div>}
  </div>;
}

export function AdminAccountsPanel({ admins }: { admins: AuthUser[] }) {
  const { isArabic } = useLanguage();
  const [adminList, setAdminList] = useState(admins);
  const currentUser = typeof window !== "undefined" ? readUser() : null;
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    const body = Object.fromEntries(new FormData(event.currentTarget).entries());

    try {
      const response = await api.post<ApiResponse<AuthUser>>("/admin/users", body);
      setAdminList(current => [response.data, ...current]);
      setMessage(isArabic ? "تم إنشاء حساب المسؤول." : "Compte administrateur créé.");
      event.currentTarget.reset();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : isArabic ? "تعذر إنشاء حساب المسؤول." : "Impossible de créer le compte administrateur.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteAdmin(admin: AuthUser) {
    const confirmed = window.confirm(isArabic ? `هل تريد حذف حساب ${admin.fullName}؟` : `Supprimer le compte administrateur ${admin.fullName} ?`);
    if (!confirmed) return;
    setSaving(true);
    setMessage(null);

    try {
      await api.delete(`/admin/users/${admin.id}`);
      setAdminList(current => current.filter(item => item.id !== admin.id));
      setMessage(isArabic ? "تم حذف حساب المسؤول." : "Compte administrateur supprimé.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : isArabic ? "تعذر حذف هذا المسؤول." : "Impossible de supprimer cet administrateur.");
    } finally {
      setSaving(false);
    }
  }

  return <section className="panel admin-users-panel" id="administrateurs">
    <div className="panel-header"><div><h2>{isArabic ? "المسؤولون" : "Administrateurs"}</h2><p>{isArabic ? "أضف حسابا داخليا لتدبير الطلبات." : "Ajoutez un compte interne pour gérer les demandes."}</p></div></div>
    <div className="admin-users-grid">
      <form className="admin-create-form" onSubmit={submit}>
        <label>{isArabic ? "الاسم الكامل" : "Nom complet"}<input name="fullName" required placeholder={isArabic ? "اسم المسؤول" : "Nom de l’administrateur"} /></label>
        <label>{isArabic ? "البريد الإلكتروني" : "Email"}<input name="email" type="email" required placeholder="admin@taawoun.ma" /></label>
        <label>{isArabic ? "الهاتف" : "Téléphone"}<input name="phone" placeholder={isArabic ? "اختياري" : "Optionnel"} /></label>
        <label>{isArabic ? "كلمة المرور" : "Mot de passe"}<input name="password" type="password" minLength={6} required placeholder={isArabic ? "6 أحرف على الأقل" : "Minimum 6 caractères"} /></label>
        <label>{isArabic ? "تأكيد كلمة المرور" : "Confirmer le mot de passe"}<input name="passwordConfirmation" type="password" minLength={6} required placeholder={isArabic ? "أعد كتابة كلمة المرور" : "Retapez le mot de passe"} /></label>
        <button disabled={saving}>{saving ? (isArabic ? "جاري الإنشاء..." : "Création...") : (isArabic ? "إنشاء مسؤول" : "Créer l’administrateur")}</button>
        {message && <p>{message}</p>}
      </form>
      <div className="admin-list">
        {adminList.length === 0 && <p>{isArabic ? "لا يوجد أي مسؤول." : "Aucun administrateur trouvé."}</p>}
        {adminList.map(admin => <article key={admin.id}>
          <span>{initials(admin.fullName)}</span>
          <div><strong>{admin.fullName}</strong><small>{admin.email}{admin.phone ? ` · ${admin.phone}` : ""}</small></div>
          <button type="button" disabled={saving || currentUser?.id === admin.id} onClick={() => void deleteAdmin(admin)}>{currentUser?.id === admin.id ? (isArabic ? "أنت" : "Vous") : (isArabic ? "حذف" : "Supprimer")}</button>
        </article>)}
      </div>
    </div>
  </section>;
}

const emptyExhibitionForm = {
  id: 0,
  slug: "",
  title: "",
  titleAr: "",
  location: "",
  locationAr: "",
  region: "",
  regionAr: "",
  period: "",
  periodAr: "",
  category: "",
  categoryAr: "",
  summary: "",
  summaryAr: "",
  audience: "",
  audienceAr: "",
  status: "planned" as Exhibition["status"],
  standApplicationsCloseAt: "",
  featured: false,
};

export function ExhibitionManagerPanel({ initialExhibitions }: { initialExhibitions: Exhibition[] }) {
  const { isArabic } = useLanguage();
  const [items, setItems] = useState(initialExhibitions);
  const [form, setForm] = useState(emptyExhibitionForm);
  const [image, setImage] = useState<File | null>(null);
  const [imageInputKey, setImageInputKey] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const editing = form.id > 0;

  function updateField(name: string, value: string | boolean) {
    setForm(current => ({ ...current, [name]: value }));
  }

  function edit(exhibition: Exhibition) {
    setForm({
      ...exhibition,
      titleAr: exhibition.titleAr ?? "",
      locationAr: exhibition.locationAr ?? "",
      regionAr: exhibition.regionAr ?? "",
      periodAr: exhibition.periodAr ?? "",
      categoryAr: exhibition.categoryAr ?? "",
      summaryAr: exhibition.summaryAr ?? "",
      audienceAr: exhibition.audienceAr ?? "",
      standApplicationsCloseAt: exhibition.standApplicationsCloseAt ?? "",
    });
    setImage(null);
    setImageInputKey(current => current + 1);
    setMessage(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    const payload = new FormData();
    payload.append("slug", form.slug);
    payload.append("title", form.title);
    payload.append("titleAr", form.titleAr);
    payload.append("location", form.location);
    payload.append("locationAr", form.locationAr);
    payload.append("region", form.region);
    payload.append("regionAr", form.regionAr);
    payload.append("period", form.period);
    payload.append("periodAr", form.periodAr);
    payload.append("category", form.category);
    payload.append("categoryAr", form.categoryAr);
    payload.append("summary", form.summary);
    payload.append("summaryAr", form.summaryAr);
    payload.append("audience", form.audience);
    payload.append("audienceAr", form.audienceAr);
    payload.append("status", form.status);
    payload.append("standApplicationsCloseAt", form.standApplicationsCloseAt ?? "");
    payload.append("featured", String(form.featured));
    if (image) payload.append("image", image);

    try {
      const response = await api.post<ApiResponse<Exhibition>>(editing ? `/admin/exhibitions/${form.id}` : "/admin/exhibitions", payload);
      setItems(current => editing ? current.map(item => item.id === response.data.id ? response.data : item) : [response.data, ...current]);
      setForm(emptyExhibitionForm);
      setImage(null);
      setImageInputKey(current => current + 1);
      setMessage(isArabic ? "تم حفظ المعرض." : "Exposition enregistrée.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : isArabic ? "تعذر حفظ المعرض." : "Impossible d’enregistrer l’exposition.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(exhibition: Exhibition) {
    if (!window.confirm(isArabic ? `هل تريد حذف ${exhibition.title}؟` : `Supprimer ${exhibition.title} ?`)) return;
    setSaving(true);
    setMessage(null);
    try {
      await api.delete(`/admin/exhibitions/${exhibition.id}`);
      setItems(current => current.filter(item => item.id !== exhibition.id));
      if (form.id === exhibition.id) setForm(emptyExhibitionForm);
      setMessage(isArabic ? "تم حذف المعرض." : "Exposition supprimée.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : isArabic ? "تعذر حذف المعرض." : "Impossible de supprimer l’exposition.");
    } finally {
      setSaving(false);
    }
  }

  return <section className="panel admin-manager-panel" id="admin-exhibitions">
    <div className="panel-header"><div><h2>{isArabic ? "إدارة المعارض" : "Gestion des expositions"}</h2><p>{isArabic ? "أضف وعدّل واحذف المعارض التي تظهر في واجهة الموقع." : "Ajoutez, modifiez et supprimez les événements affichés sur le site."}</p></div></div>
    <div className="admin-manager-grid">
      <form className="admin-editor-form" onSubmit={submit}>
        <label>{isArabic ? "العنوان" : "Titre"}<input value={form.title} onChange={event => updateField("title", event.target.value)} required /></label>
        <label>{isArabic ? "العنوان بالعربية (اختياري)" : "Titre en arabe (facultatif)"}<input dir="rtl" lang="ar" value={form.titleAr} onChange={event => updateField("titleAr", event.target.value)} /></label>
        <label>{isArabic ? "المدينة / المكان" : "Ville / lieu"}<input value={form.location} onChange={event => updateField("location", event.target.value)} required /></label>
        <label>{isArabic ? "المكان بالعربية (اختياري)" : "Lieu en arabe (facultatif)"}<input dir="rtl" lang="ar" value={form.locationAr} onChange={event => updateField("locationAr", event.target.value)} /></label>
        <label>{isArabic ? "الجهة" : "Région"}<input value={form.region} onChange={event => updateField("region", event.target.value)} required /></label>
        <label>{isArabic ? "الجهة بالعربية (اختياري)" : "Région en arabe (facultatif)"}<input dir="rtl" lang="ar" value={form.regionAr} onChange={event => updateField("regionAr", event.target.value)} /></label>
        <label>{isArabic ? "الفترة" : "Période"}<input value={form.period} onChange={event => updateField("period", event.target.value)} required /></label>
        <label>{isArabic ? "الفترة بالعربية (اختياري)" : "Période en arabe (facultatif)"}<input dir="rtl" lang="ar" value={form.periodAr} onChange={event => updateField("periodAr", event.target.value)} /></label>
        <label>{isArabic ? "الصنف" : "Catégorie"}<input value={form.category} onChange={event => updateField("category", event.target.value)} required /></label>
        <label>{isArabic ? "الصنف بالعربية (اختياري)" : "Catégorie en arabe (facultatif)"}<input dir="rtl" lang="ar" value={form.categoryAr} onChange={event => updateField("categoryAr", event.target.value)} /></label>
        <label>{isArabic ? "الحالة" : "Statut"}<select value={form.status} onChange={event => updateField("status", event.target.value)}><option value="planned">{isArabic ? "مبرمج" : "Programmé"}</option><option value="open">{isArabic ? "مفتوح" : "Ouvert"}</option><option value="closed">{isArabic ? "مغلق" : "Clôturé"}</option></select></label>
        <label className="wide">{isArabic ? "الملخص" : "Résumé"}<textarea value={form.summary} onChange={event => updateField("summary", event.target.value)} required /></label>
        <label className="wide">{isArabic ? "الملخص بالعربية (اختياري)" : "Résumé en arabe (facultatif)"}<textarea dir="rtl" lang="ar" value={form.summaryAr} onChange={event => updateField("summaryAr", event.target.value)} /></label>
        <label className="wide">{isArabic ? "الجمهور المستهدف" : "Public cible"}<textarea value={form.audience} onChange={event => updateField("audience", event.target.value)} /></label>
        <label className="wide">{isArabic ? "الجمهور بالعربية (اختياري)" : "Public cible en arabe (facultatif)"}<textarea dir="rtl" lang="ar" value={form.audienceAr} onChange={event => updateField("audienceAr", event.target.value)} /></label>
        <label>{isArabic ? "آخر أجل للترشيح" : "Clôture candidatures"}<input type="date" value={form.standApplicationsCloseAt ?? ""} onChange={event => updateField("standApplicationsCloseAt", event.target.value)} /></label>
        <label className="wide">{isArabic ? "صورة المعرض (اختيارية)" : "Image de l’exposition (facultative)"}<input key={imageInputKey} type="file" accept="image/jpeg,image/png,image/webp" onChange={event => setImage(event.target.files?.[0] ?? null)} /><small>{isArabic ? "JPG أو PNG أو WebP، بحد أقصى 5 MB." : "JPG, PNG ou WebP, 5 MB maximum."}</small></label>
        <label className="check-label"><input type="checkbox" checked={form.featured} onChange={event => updateField("featured", event.target.checked)} />{isArabic ? "إظهاره كمعرض رئيسي" : "Mettre en avant"}</label>
        <div className="admin-form-actions wide"><button type="button" onClick={() => { setForm(emptyExhibitionForm); setImage(null); setImageInputKey(current => current + 1); }}>{isArabic ? "إلغاء" : "Annuler"}</button><button disabled={saving}>{saving ? (isArabic ? "جاري الحفظ..." : "Enregistrement...") : editing ? (isArabic ? "تحديث المعرض" : "Mettre à jour") : (isArabic ? "إضافة معرض" : "Ajouter l’exposition")}</button></div>
        {message && <p className="admin-form-message wide">{message}</p>}
      </form>
      <div className="admin-management-list">
        {items.map(exhibition => <article key={exhibition.id}><div><strong>{isArabic ? exhibition.titleAr || exhibition.title : exhibition.title}</strong><small>{isArabic ? exhibition.locationAr || exhibition.location : exhibition.location} · {isArabic ? exhibition.periodAr || exhibition.period : exhibition.period} · {exhibition.status}</small></div><div className="admin-list-actions"><button type="button" onClick={() => edit(exhibition)}>{isArabic ? "تعديل" : "Modifier"}</button><button type="button" onClick={() => void remove(exhibition)} disabled={saving}>{isArabic ? "حذف" : "Supprimer"}</button></div></article>)}
      </div>
    </div>
  </section>;
}

export function DocumentManagerPanel({ initialDocuments }: { initialDocuments: OfficialDocument[] }) {
  const { isArabic } = useLanguage();
  const [items, setItems] = useState(initialDocuments);
  const [editing, setEditing] = useState<OfficialDocument | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    const form = new FormData(event.currentTarget);

    try {
      const response = editing?.id ? await api.put<ApiResponse<OfficialDocument>>(`/admin/documents/${editing.id}`, Object.fromEntries(form.entries())) : await api.post<ApiResponse<OfficialDocument>>("/admin/documents", form);
      setItems(current => editing?.id ? current.map(item => item.id === response.data.id ? response.data : item) : [response.data, ...current]);
      setEditing(null);
      setFileName("");
      event.currentTarget.reset();
      setMessage(isArabic ? "تم حفظ الوثيقة." : "Document enregistré.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : isArabic ? "تعذر حفظ الوثيقة." : "Impossible d’enregistrer le document.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(document: OfficialDocument) {
    if (!document.id || !window.confirm(isArabic ? `هل تريد حذف ${document.title}؟` : `Supprimer ${document.title} ?`)) return;
    setSaving(true);
    setMessage(null);
    try {
      await api.delete(`/admin/documents/${document.id}`);
      setItems(current => current.filter(item => item.id !== document.id));
      if (editing?.id === document.id) setEditing(null);
      setMessage(isArabic ? "تم حذف الوثيقة." : "Document supprimé.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : isArabic ? "تعذر حذف الوثيقة." : "Impossible de supprimer le document.");
    } finally {
      setSaving(false);
    }
  }

  return <section className="panel admin-manager-panel" id="admin-documents">
    <div className="panel-header"><div><h2>{isArabic ? "إدارة الوثائق" : "Gestion des documents"}</h2><p>{isArabic ? "ارفع ملفات PDF الرسمية وعدّل عناوينها ووصفها." : "Téléversez les PDF officiels et modifiez leurs titres/descriptions."}</p></div></div>
    <div className="admin-manager-grid">
      <form className="admin-editor-form" onSubmit={submit} key={editing?.id ?? "new-document"}>
        <label>{isArabic ? "العنوان" : "Titre"}<input name="title" required defaultValue={editing?.title ?? ""} /></label>
        <label>{isArabic ? "الصنف" : "Catégorie"}<input name="category" required defaultValue={editing?.category ?? ""} /></label>
        <label>{isArabic ? "الترتيب" : "Ordre"}<input name="sortOrder" type="number" defaultValue={editing?.sortOrder ?? 0} /></label>
        <label>{isArabic ? "معلومات الملف" : "Info fichier"}<input name="meta" placeholder="PDF · 4 pages" defaultValue={editing?.meta ?? ""} /></label>
        <label className="wide">{isArabic ? "الوصف" : "Description"}<textarea name="description" required defaultValue={editing?.description ?? ""} /></label>
        {!editing && <label className="wide file-upload-field">
          <span>{isArabic ? "ملف PDF" : "Fichier PDF"}</span>
          <input name="file" type="file" accept="application/pdf" required onChange={event => setFileName(event.target.files?.[0]?.name ?? "")} />
          <b>{fileName || (isArabic ? "اختر ملف PDF" : "Choisir un fichier PDF")}</b>
        </label>}
        <div className="admin-form-actions wide"><button type="button" onClick={() => setEditing(null)}>{isArabic ? "إلغاء" : "Annuler"}</button><button disabled={saving}>{saving ? (isArabic ? "جاري الحفظ..." : "Enregistrement...") : editing ? (isArabic ? "تحديث الوثيقة" : "Mettre à jour") : (isArabic ? "إضافة وثيقة" : "Ajouter le document")}</button></div>
        {message && <p className="admin-form-message wide">{message}</p>}
      </form>
      <div className="admin-management-list">
        <p className="admin-list-summary">{isArabic ? `${items.length} وثيقة متاحة حالياً.` : `${items.length} document(s) disponible(s).`}</p>
        {items.length === 0 && <p className="admin-list-empty">{isArabic ? "لا توجد وثائق بعد. أضف أول وثيقة رسمية من النموذج." : "Aucun document pour le moment. Ajoutez le premier document officiel depuis le formulaire."}</p>}
        {items.map(document => <article key={document.id ?? document.file}><div><strong>{document.title}</strong><small>{document.category} · {document.meta}</small><a href={document.file} target="_blank" rel="noreferrer">{isArabic ? "فتح الملف" : "Ouvrir le PDF"}</a></div><div className="admin-list-actions"><button type="button" onClick={() => setEditing(document)}>{isArabic ? "تعديل" : "Modifier"}</button><button type="button" onClick={() => void remove(document)} disabled={saving || !document.id}>{isArabic ? "حذف" : "Supprimer"}</button></div></article>)}
      </div>
    </div>
  </section>;
}

export function Dashboard({ requests, notifications = [], admins = [], exhibitions = [], documents = [] }: { requests: CooperativeRequest[]; notifications?: RequestActivityLog[]; admins?: AuthUser[]; exhibitions?: Exhibition[]; documents?: OfficialDocument[] }) {
  const { language, isArabic } = useLanguage();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [regionFilter, setRegionFilter] = useState("all");
  const [sectorFilter, setSectorFilter] = useState("all");
  const [exporting, setExporting] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const statusLabels = statusCopies[language];
  const statusFilters = filterCopies[language];

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileMenuOpen]);

  const submitted = requests.filter(request => request.status === "submitted").length;
  const incomplete = requests.filter(request => ["documents_missing", "awaiting_correction"].includes(request.status)).length;
  const approved = requests.filter(request => request.status === "approved").length;
  const members = requests.reduce((total, request) => total + (request.membersCount ?? 0), 0);
  const womenAverage = requests.length ? Math.round(requests.reduce((total, request) => total + (request.womenRate ?? 0), 0) / requests.length) : 0;
  const documentsTotal = requests.length * 7;
  const uniqueRegions = new Set(requests.map(request => request.payload?.region).filter(Boolean)).size;
  const regionOptions = useMemo(() => Array.from(new Set(requests.map(request => request.payload?.region).filter(Boolean) as string[])).sort(), [requests]);
  const sectorOptions = useMemo(() => Array.from(new Set(requests.map(request => request.payload?.categoryName).filter(Boolean) as string[])).sort(), [requests]);
  const statusBreakdown = useMemo(() => Object.entries(statusLabels).map(([key, copy]) => ({
    key,
    label: copy.label,
    color: copy.color,
    count: requests.filter(request => request.status === key).length,
  })).filter(item => item.count > 0), [requests, statusLabels]);
  const regionBreakdown = useMemo(() => regionOptions.map(region => ({
    region,
    count: requests.filter(request => request.payload?.region === region).length,
  })).sort((a, b) => b.count - a.count).slice(0, 4), [requests, regionOptions]);

  const filteredRequests = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return requests.filter(request => {
      const matchesStatus = statusFilter === "all" || request.status === statusFilter;
      const matchesRegion = regionFilter === "all" || request.payload?.region === regionFilter;
      const matchesSector = sectorFilter === "all" || request.payload?.categoryName === sectorFilter;
      const searchable = `${request.cooperativeName} ${request.address ?? ""} ${request.payload?.reference ?? ""} ${request.payload?.region ?? ""} ${request.payload?.categoryName ?? ""}`.toLowerCase();
      return matchesStatus && matchesRegion && matchesSector && (normalizedQuery === "" || searchable.includes(normalizedQuery));
    });
  }, [query, requests, statusFilter, regionFilter, sectorFilter]);

  const stats = [
    [isArabic ? "الطلبات المستلمة" : "Demandes reçues", String(requests.length), isArabic ? "ملفات مودعة" : "Dossiers déposés", "report", "green"],
    [isArabic ? "في الانتظار" : "En attente", String(submitted), isArabic ? "للمراجعة" : "À examiner", "wallet", "orange"],
    [isArabic ? "للتصحيح" : "À corriger", String(incomplete), isArabic ? "وثائق أو ملف" : "Documents ou dossier", "report", "orange"],
    [isArabic ? "الأعضاء المصرح بهم" : "Membres déclarés", String(members), isArabic ? "داخل الملفات" : "Dans les dossiers", "members", "blue"],
    [isArabic ? "متوسط نسبة النساء" : "Taux femmes moyen", `${womenAverage}%`, approved ? (isArabic ? `${approved} مقبولة` : `${approved} approuvée(s)`) : (isArabic ? "مؤشر للمتابعة" : "Impact à suivre"), "chart", "purple"],
  ];

  async function exportExcel() {
    setExporting(true);
    try {
      await api.download("/admin/cooperatives/export", "classification-cooperatives.xlsx");
    } finally {
      setExporting(false);
    }
  }

  return <div className={isArabic ? "dashboard dashboard-rtl" : "dashboard"} dir="ltr">
    <Sidebar total={requests.length} open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)}/>
    {mobileMenuOpen && <button className="mobile-sidebar-backdrop" type="button" aria-label={isArabic ? "إغلاق القائمة" : "Fermer le menu"} onClick={() => setMobileMenuOpen(false)}/>}
    <main className="content" dir={isArabic ? "rtl" : "ltr"}>
    <header className="topbar">
      <button className="mobile-brand" type="button" aria-expanded={mobileMenuOpen} aria-label={isArabic ? "فتح قائمة الإدارة" : "Ouvrir le menu d’administration"} onClick={() => setMobileMenuOpen(true)}>☰</button>
      <label className="search"><Icon name="search" size={19}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder={isArabic ? "ابحث عن تعاونية أو مرجع..." : "Rechercher une coopérative, une référence..."}/></label>
      <div className="top-actions"><button className="export-excel-button" type="button" onClick={() => void exportExcel()} disabled={exporting}>{exporting ? (isArabic ? "جاري التصدير..." : "Export...") : (isArabic ? "تصدير Excel" : "Exporter Excel")}</button><LanguageToggle className="subpage-language"/><SmartNotificationBell notifications={notifications}/><LogoutButton/></div>
    </header>
    <div className="page">
      <section className="welcome" id="vue-generale"><div><p className="date">{isArabic ? "لوحة التحكم" : "TABLEAU DE BORD"}</p><h1>{isArabic ? "تتبع طلبات التعاونيات." : "Suivi des demandes coopératives."}</h1><p>{isArabic ? "اطلع على الملفات المودعة من طرف التعاونيات وتابع تقدمها." : "Consultez les dossiers déposés par les coopératives et suivez leur avancement."}</p></div></section>
      <section className="stats-grid">{stats.map(([label, value, change, icon, tone]) => <article className="stat-card" key={label}><div className={`stat-icon ${tone}`}><Icon name={icon}/></div><div><p>{label}</p><strong>{value}</strong><small>{change}</small></div></article>)}</section>
      <div className="main-grid" id="demandes">
        <section className="panel projects-panel">
          <div className="panel-header dashboard-filter-header">
            <div><h2>{isArabic ? "أحدث الطلبات" : "Demandes récentes"}</h2><p>{isArabic ? "تابع مراحل إنشاء التعاونيات." : "Suivez l’avancement des créations de coopératives."}</p></div>
            <div className="dashboard-filter-group">
              <select value={statusFilter} onChange={event => setStatusFilter(event.target.value)}>{statusFilters.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select>
              <select value={regionFilter} onChange={event => setRegionFilter(event.target.value)}>
                <option value="all">{isArabic ? "كل الجهات" : "Toutes les régions"}</option>
                {regionOptions.map(region => <option value={region} key={region}>{region}</option>)}
              </select>
              <select value={sectorFilter} onChange={event => setSectorFilter(event.target.value)}>
                <option value="all">{isArabic ? "كل القطاعات" : "Tous les secteurs"}</option>
                {sectorOptions.map(sector => <option value={sector} key={sector}>{sector}</option>)}
              </select>
            </div>
          </div>
          <div className="project-list">
            {filteredRequests.length === 0 ? <div className="empty-dashboard"><strong>{isArabic ? "لا توجد طلبات." : "Aucune demande trouvée."}</strong><p>{isArabic ? "جرب كلمة أخرى أو حالة أخرى." : "Essayez un autre mot-clé ou un autre statut."}</p></div> : filteredRequests.map(request => {
              const status = statusLabels[request.status as keyof typeof statusLabels] ?? statusLabels.submitted;
              return <Link className="project-row request-row-link" href={`/dashboard/demandes/${request.id}`} key={request.id}><span className="project-symbol" style={{background:`${status.color}18`,color:status.color}}>◆</span><div className="project-main"><div className="project-title"><span><strong>{request.cooperativeName}</strong><small>{requestReference(request)} · {request.address ?? (isArabic ? "العنوان غير محدد" : "Adresse non renseignée")}</small></span><b>{status.label}</b></div><div className="progress"><i style={{width:`${status.progress}%`,background:status.color}}/></div><div className="project-meta"><span>{isArabic ? "الأعضاء" : "Membres"} <b>{request.membersCount ?? 0}</b></span><span>{isArabic ? "الإيداع" : "Dépôt"} <b>{formatDate(request.submittedAt, isArabic)}</b></span></div></div><span className="row-action"><Icon name="arrow"/></span></Link>;
            })}
          </div>
        </section>
        <section className="panel activity-panel"><div className="panel-header"><div><h2>{isArabic ? "النشاط الأخير" : "Activité récente"}</h2><p>{isArabic ? "آخر الملفات المسجلة." : "Derniers dossiers enregistrés."}</p></div><span className="row-action"><Icon name="dots"/></span></div><div className="activity-list">{requests.slice(0, 5).map(request => <Link className="activity activity-link" href={`/dashboard/demandes/${request.id}`} key={request.id}><span className="avatar mint">{initials(request.cooperativeName)}</span><div><p><strong>{request.cooperativeName}</strong> {isArabic ? "أودعت طلب إنشاء" : "a déposé une demande de création"}</p><small>{formatDate(request.submittedAt, isArabic)} · {request.membersCount ?? 0} {isArabic ? "عضو" : "membres"}</small></div></Link>)}{requests.length === 0 && <article className="activity"><span className="avatar peach">i</span><div><p><strong>{isArabic ? "في الانتظار" : "En attente"}</strong> {isArabic ? "لا يوجد أي طلب مسجل." : "aucune demande enregistrée."}</p><small>{isArabic ? "سيظهر أول إيداع هنا." : "Le prochain dépôt apparaîtra ici."}</small></div></article>}</div></section>
      </div>
      <section className="insight-card"><div className="insight-art"><i/><i/><span>✦</span></div><div><p>{isArabic ? "المرحلة التالية" : "PROCHAINE ÉTAPE"}</p><h2>{isArabic ? "المراجعة الإدارية مفعلة" : "Validation administrative active"}</h2><span>{isArabic ? "افتح طلبا لتحديث حالته، إضافة ملاحظة، ومراجعة الوثائق." : "Ouvrez une demande pour modifier son statut, ajouter une note et vérifier les documents."}</span></div>{requests[0] && <a href={`/dashboard/demandes/${requests[0].id}`}>{isArabic ? "فتح ملف" : "Ouvrir un dossier"} <Icon name="arrow" size={16}/></a>}</section>
      <section className="admin-sections-grid">
        <article className="panel dashboard-info-panel" id="cooperatives"><div className="panel-header"><div><h2>{isArabic ? "التعاونيات" : "Coopératives"}</h2><p>{isArabic ? "نظرة سريعة على التعاونيات المودعة." : "Vue rapide des coopératives déposées."}</p></div></div><div><strong>{requests.length}</strong><span>{isArabic ? "ملفات تعاونيات" : "dossiers coopératifs"}</span><small>{uniqueRegions} {isArabic ? "جهة ممثلة" : "région(s) représentée(s)"}</small></div></article>
        <article className="panel dashboard-info-panel" id="documents"><div className="panel-header"><div><h2>{isArabic ? "الوثائق" : "Documents"}</h2><p>{isArabic ? "كل ملف يتبع لائحة تحقق إدارية." : "Chaque dossier suit une checklist administrative."}</p></div></div><div><strong>{documentsTotal}</strong><span>{isArabic ? "وثيقة منتظرة" : "pièces attendues"}</span><small>{incomplete} {isArabic ? "ملف للتصحيح" : "dossier(s) à corriger"}</small></div></article>
        <article className="panel dashboard-info-panel" id="statistiques"><div className="panel-header"><div><h2>{isArabic ? "الإحصائيات" : "Statistiques"}</h2><p>{isArabic ? "مؤشرات التتبع." : "Indicateurs de suivi."}</p></div></div><div><strong>{approved}</strong><span>{isArabic ? "طلبات مقبولة" : "demandes approuvées"}</span><small>{womenAverage}% {isArabic ? "متوسط نسبة النساء" : "taux femmes moyen"}</small></div></article>
      </section>
      <section className="admin-analytics-grid">
        <article className="panel analytics-panel">
          <div className="panel-header"><div><h2>{isArabic ? "توزيع الحالات" : "Répartition par statut"}</h2><p>{isArabic ? "قراءة سريعة لوضعية الملفات." : "Lecture rapide de l’état des dossiers."}</p></div></div>
          <div className="analytics-bars">
            {statusBreakdown.length === 0 && <p className="analytics-empty">{isArabic ? "لا توجد بيانات بعد." : "Aucune donnée pour le moment."}</p>}
            {statusBreakdown.map(item => {
              const percent = requests.length ? Math.round((item.count / requests.length) * 100) : 0;
              return <div className="analytics-row" key={item.key}><span>{item.label}</span><i><b style={{ width: `${percent}%`, background: item.color }} /></i><strong>{item.count}</strong></div>;
            })}
          </div>
        </article>
        <article className="panel analytics-panel">
          <div className="panel-header"><div><h2>{isArabic ? "الجهات الأكثر نشاطا" : "Régions les plus actives"}</h2><p>{isArabic ? "حسب الطلبات المسجلة." : "Selon les demandes enregistrées."}</p></div></div>
          <div className="analytics-bars">
            {regionBreakdown.length === 0 && <p className="analytics-empty">{isArabic ? "لا توجد بيانات بعد." : "Aucune donnée pour le moment."}</p>}
            {regionBreakdown.map(item => {
              const percent = requests.length ? Math.round((item.count / requests.length) * 100) : 0;
              return <div className="analytics-row" key={item.region}><span>{item.region}</span><i><b style={{ width: `${percent}%` }} /></i><strong>{item.count}</strong></div>;
            })}
          </div>
        </article>
      </section>
      <section className="admin-management-shortcuts">
        <Link className="panel dashboard-info-panel" href="/dashboard/expositions"><strong>{exhibitions.length}</strong><span>{isArabic ? "المعارض" : "Gérer les expositions"}</span><small>{isArabic ? "إضافة، تعديل، حذف" : "Ajouter, modifier, supprimer"}</small></Link>
        <Link className="panel dashboard-info-panel" href="/dashboard/documents"><strong>{documents.length}</strong><span>{isArabic ? "الوثائق" : "Gérer les documents"}</span><small>{isArabic ? "ملفات PDF والعناوين" : "PDF, titres et descriptions"}</small></Link>
        <Link className="panel dashboard-info-panel" href="/dashboard/administrateurs"><strong>{admins.length}</strong><span>{isArabic ? "المسؤولون" : "Administrateurs"}</span><small>{isArabic ? "حسابات الإدارة" : "Comptes de gestion"}</small></Link>
        <Link className="panel dashboard-info-panel" href="/dashboard/notifications"><strong>{notifications.filter(notification => !notification.isRead).length}</strong><span>{isArabic ? "الإشعارات" : "Notifications"}</span><small>{isArabic ? "غير مقروءة" : "non lue(s)"}</small></Link>
      </section>
    </div>
  </main></div>;
}
