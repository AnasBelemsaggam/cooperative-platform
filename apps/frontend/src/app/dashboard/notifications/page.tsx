"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AdminPageShell } from "@/features/dashboard/components/admin-page-shell";
import { useLanguage } from "@/features/i18n/use-language";
import { api } from "@/lib/api/client";
import type { ApiResponse, RequestActivityLog } from "@/types/api";

function text(notification: RequestActivityLog, isArabic: boolean) {
  const name = notification.cooperativeName ?? (isArabic ? "ملف" : "Un dossier");
  if (isArabic) {
    if (notification.action === "document_uploaded") return `${name} أضاف وثيقة.`;
    if (notification.action === "document_status_changed") return `${name} : تم تحديث الوثيقة.`;
    if (notification.action === "status_changed") return `${name} : تم تحديث الحالة.`;
    return `${name} : نشاط جديد.`;
  }
  if (notification.action === "document_uploaded") return `${name} a ajouté un document.`;
  if (notification.action === "document_status_changed") return `${name} : document mis à jour.`;
  if (notification.action === "status_changed") return `${name} : statut mis à jour.`;
  return `${name} : nouvelle activité.`;
}

export default function AdminNotificationsPage() {
  const { isArabic } = useLanguage();
  const [items, setItems] = useState<RequestActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<ApiResponse<RequestActivityLog[]>>("/admin/notifications")
      .then(response => setItems(response.data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  async function markOne(id: number) {
    setItems(current => current.map(item => item.id === id ? { ...item, isRead: true } : item));
    await api.put(`/admin/notifications/${id}/read`, {}).catch(() => undefined);
  }

  async function markAll() {
    setItems(current => current.map(item => ({ ...item, isRead: true })));
    await api.put("/admin/notifications/read-all", {}).catch(() => undefined);
  }

  const unread = items.filter(item => !item.isRead).length;

  return <AdminPageShell title={isArabic ? "مركز الإشعارات" : "Centre de notifications"} subtitle={isArabic ? "تابعوا الطلبات الجديدة والوثائق المضافة والتغييرات المهمة." : "Suivez les nouveaux dépôts, documents ajoutés et changements importants."}>
    <section className="panel admin-notifications-panel">
      <div className="panel-header">
        <div><h2>{isArabic ? "الإشعارات" : "Notifications"}</h2><p>{isArabic ? `${unread} إشعار غير مقروء.` : `${unread} notification(s) non lue(s).`}</p></div>
        <button className="admin-primary-action" type="button" onClick={markAll} disabled={unread === 0}>{isArabic ? "تحديد الكل كمقروء" : "Tout marquer lu"}</button>
      </div>
      <div className="admin-notification-list">
        {loading && <p>{isArabic ? "جار تحميل الإشعارات..." : "Chargement des notifications..."}</p>}
        {!loading && items.length === 0 && <p>{isArabic ? "لا توجد إشعارات حاليا." : "Aucune notification pour le moment."}</p>}
        {items.map(notification => <article className={notification.isRead ? "read" : "unread"} key={notification.id}>
          <span>{notification.isRead ? (isArabic ? "مقروء" : "Lu") : (isArabic ? "جديد" : "Nouveau")}</span>
          <div>
            <strong>{text(notification, isArabic)}</strong>
            {notification.note && <small>{notification.note}</small>}
            <em>{notification.createdAt ? new Intl.DateTimeFormat(isArabic ? "ar-MA" : "fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(notification.createdAt)) : ""}</em>
          </div>
          <div className="admin-list-actions">
            <Link href={`/dashboard/demandes/${notification.requestId}`}>{isArabic ? "فتح" : "Ouvrir"}</Link>
            {!notification.isRead && <button type="button" onClick={() => void markOne(notification.id)}>{isArabic ? "تحديد كمقروء" : "Marquer lu"}</button>}
          </div>
        </article>)}
      </div>
    </section>
  </AdminPageShell>;
}
