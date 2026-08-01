"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { LogoutButton } from "@/features/auth/logout-button";
import { LanguageToggle } from "@/features/i18n/language-toggle";
import { useLanguage } from "@/features/i18n/use-language";

export function AdminPageShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  const { isArabic } = useLanguage();

  return <main className="admin-subpage" dir={isArabic ? "rtl" : "ltr"}>
      <header className="subpage-header">
        <Link href="/" className="subpage-brand" aria-label={isArabic ? "العودة إلى الصفحة الرئيسية" : "Retour à l’accueil"}><span className="brand-mark"><i/><i/><i/></span><strong>Taâwoun</strong></Link>
        <nav>
          <Link href="/dashboard" className="admin-dashboard-return">{isArabic ? "العودة إلى لوحة التحكم" : "Retour au tableau de bord"}</Link>
          <Link href="/dashboard/expositions">{isArabic ? "المعارض" : "Expositions"}</Link>
          <Link href="/dashboard/documents">{isArabic ? "الوثائق" : "Documents"}</Link>
          <Link href="/dashboard/administrateurs">{isArabic ? "المسؤولون" : "Administrateurs"}</Link>
          <Link href="/dashboard/notifications">{isArabic ? "الإشعارات" : "Notifications"}</Link>
          <LanguageToggle className="subpage-language"/>
          <LogoutButton/>
        </nav>
      </header>
      <section className="admin-subpage-hero">
        <p>{isArabic ? "فضاء الإدارة" : "ESPACE ADMIN"}</p>
        <h1>{title}</h1>
        <span>{subtitle}</span>
      </section>
      <div className="admin-subpage-content">{children}</div>
    </main>;
}

