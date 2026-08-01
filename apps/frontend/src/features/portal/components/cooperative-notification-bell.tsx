"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/features/i18n/use-language";
import { api } from "@/lib/api/client";
import type { ApiResponse, RequestActivityLog } from "@/types/api";

const statusLabels = {
  fr: {
    submitted: "déposée",
    under_review: "en cours de vérification",
    documents_missing: "documents incomplets",
    awaiting_correction: "en attente de correction",
    approved: "approuvée",
    rejected: "rejetée",
  },
  ar: {
    submitted: "مودع",
    under_review: "قيد المراجعة",
    documents_missing: "وثائقه ناقصة",
    awaiting_correction: "في انتظار التصحيح",
    approved: "مقبول",
    rejected: "مرفوض",
  },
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

function notificationText(notification: RequestActivityLog, language: "fr" | "ar") {
  const isArabic = language === "ar";
  const cooperative = notification.cooperativeName ?? (isArabic ? "طلبك" : "Votre demande");

  if (notification.action === "status_changed") {
    const status = statusLabels[language][notification.newValue as keyof typeof statusLabels.fr] ?? notification.newValue;
    return isArabic ? `أصبح طلب ${cooperative}: ${status}.` : `La demande ${cooperative} est maintenant ${status}.`;
  }

  const document = documentLabels[language][notification.field as keyof typeof documentLabels.fr] ?? (isArabic ? "وثيقة" : "Document");
  if (notification.newValue === "needs_correction") {
    return isArabic ? `${document}: تحتاج إلى التصحيح.` : `${document} doit être corrigé.`;
  }

  return isArabic ? `${document}: وثيقة ناقصة.` : `${document} est manquant.`;
}

function formatDate(value: string | null, isArabic: boolean) {
  if (!value) return "";
  return new Intl.DateTimeFormat(isArabic ? "ar-MA" : "fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function CooperativeNotificationBell() {
  const { language, isArabic } = useLanguage();
  const [notifications, setNotifications] = useState<RequestActivityLog[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const load = () => {
      api.get<ApiResponse<RequestActivityLog[]>>("/me/notifications")
        .then(response => {
          if (active) setNotifications(response.data);
        })
        .catch(() => {
          if (active) setNotifications([]);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    };

    load();
    const interval = window.setInterval(load, 30_000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  const unread = notifications.filter(notification => !notification.isRead);

  async function openNotification(notification: RequestActivityLog) {
    if (!notification.isRead) {
      setNotifications(current => current.map(item => item.id === notification.id ? { ...item, isRead: true } : item));
      await api.put(`/me/notifications/${notification.id}/read`, {}).catch(() => undefined);
    }
    window.location.href = `/mon-dossier?request=${notification.requestId}#request-summary`;
  }

  async function markAllRead() {
    if (unread.length === 0) return;
    setNotifications(current => current.map(notification => ({ ...notification, isRead: true })));
    await api.put("/me/notifications/read-all", {}).catch(() => undefined);
  }

  return <div className="notification-wrap cooperative-notification-wrap">
    <button
      className="cooperative-notification-button"
      type="button"
      aria-label={isArabic ? "الإشعارات" : "Notifications"}
      aria-expanded={open}
      onClick={() => setOpen(current => !current)}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>
      {unread.length > 0 && <b>{unread.length > 9 ? "9+" : unread.length}</b>}
    </button>

    {open && <div className="notification-menu cooperative-notification-menu">
      <div className="notification-menu-head">
        <div><strong>{isArabic ? "الإشعارات" : "Notifications"}</strong><span>{isArabic ? `${unread.length} غير مقروء` : `${unread.length} non lue(s)`}</span></div>
        <button type="button" disabled={unread.length === 0} onClick={() => void markAllRead()}>{isArabic ? "قراءة الكل" : "Tout marquer lu"}</button>
      </div>
      <div className="cooperative-notification-list">
        {loading && <p>{isArabic ? "جار التحميل..." : "Chargement..."}</p>}
        {!loading && notifications.length === 0 && <p>{isArabic ? "لا توجد إشعارات حالياً." : "Aucune notification pour le moment."}</p>}
        {notifications.map(notification => <button className={notification.isRead ? "read" : "unread"} type="button" key={notification.id} onClick={() => void openNotification(notification)}>
          <i />
          <span>
            <strong>{notificationText(notification, language)}</strong>
            {notification.note && <small>{notification.note}</small>}
            <em>{formatDate(notification.createdAt, isArabic)}</em>
          </span>
        </button>)}
      </div>
    </div>}
  </div>;
}
