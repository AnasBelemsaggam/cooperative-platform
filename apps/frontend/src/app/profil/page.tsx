"use client";

import { FormEvent, useEffect, useState } from "react";
import { RoleGate } from "@/features/auth/role-gate";
import { logout, readUser } from "@/features/auth/auth-session";
import { LanguageToggle } from "@/features/i18n/language-toggle";
import { CooperativeNotificationBell } from "@/features/portal/components/cooperative-notification-bell";
import { useLanguage } from "@/features/i18n/use-language";
import { api } from "@/lib/api/client";
import type { ApiResponse, AuthUser } from "@/types/api";

function ProfileContent() {
  const { isArabic } = useLanguage();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setUser(readUser());
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);

    const form = new FormData(event.currentTarget);
    const body = Object.fromEntries(form.entries());

    try {
      const response = await api.put<ApiResponse<AuthUser>>("/auth/me", body);
      window.localStorage.setItem("auth_user", JSON.stringify(response.data));
      setUser(response.data);
      setMessage(isArabic ? "تم تحديث الحساب." : "Profil mis à jour.");

      const passwordInput = event.currentTarget.elements.namedItem("password") as HTMLInputElement | null;
      const confirmationInput = event.currentTarget.elements.namedItem("passwordConfirmation") as HTMLInputElement | null;
      if (passwordInput) passwordInput.value = "";
      if (confirmationInput) confirmationInput.value = "";
    } catch (error) {
      setMessage(error instanceof Error ? error.message : (isArabic ? "تعذر تحديث الحساب." : "Impossible de mettre à jour le profil."));
    } finally {
      setSaving(false);
    }
  }

  if (!user) {
    return <main className="auth-page"><div className="auth-card"><h1>{isArabic ? "جاري التحميل..." : "Chargement..."}</h1></div></main>;
  }

  return <main className="my-folder-page profile-page" dir={isArabic ? "rtl" : "ltr"}>
    <header className="subpage-header">
      <a href="/" className="subpage-brand"><span className="brand-mark"><i/><i/><i/></span><strong>Taâwoun</strong></a>
      <nav>
        <a href="/mon-dossier">{isArabic ? "ملفي" : "Mon dossier"}</a>
        <a href="/creer">{isArabic ? "إنشاء طلب" : "Créer une demande"}</a>
        <a href="/documents">{isArabic ? "الوثائق المفيدة" : "Documents utiles"}</a>
        <CooperativeNotificationBell />
        <LanguageToggle className="subpage-language"/>
        <button className="logout-link" onClick={logout}>{isArabic ? "تسجيل الخروج" : "Déconnexion"}</button>
      </nav>
    </header>

    <div className="my-folder-content profile-content">
      <section className="my-folder-hero profile-hero">
        <p>{isArabic ? "الحساب" : "Profil utilisateur"}</p>
        <h1>{isArabic ? "معلومات حسابي" : "Mes informations"}</h1>
        <span>{isArabic ? "عدّل معلومات الاتصال وكلمة المرور الخاصة بحسابك." : "Modifiez vos informations de contact et votre mot de passe."}</span>
      </section>

      <section className="review-card profile-card">
        <div className="panel-header">
          <div>
            <h2>{isArabic ? "بيانات الحساب" : "Compte coopérative"}</h2>
            <p>{isArabic ? "تُستعمل هذه المعلومات في طلباتك ومراسلات الإدارة." : "Ces informations sont utilisées dans vos demandes et les échanges avec l’administration."}</p>
          </div>
        </div>

        <form className="cooperative-edit-form" onSubmit={submit}>
          <label>{isArabic ? "الاسم الكامل" : "Nom complet"}<input name="fullName" required defaultValue={user.fullName} /></label>
          <label>{isArabic ? "الهاتف" : "Téléphone"}<input name="phone" defaultValue={user.phone ?? ""} /></label>
          <label className="wide">{isArabic ? "البريد الإلكتروني" : "Email"}<input name="email" type="email" required defaultValue={user.email} /></label>
          <label className="wide">{isArabic ? "كلمة مرور جديدة" : "Nouveau mot de passe"}<input name="password" type="password" minLength={6} placeholder={isArabic ? "اتركها فارغة إذا لم ترد تغييرها" : "Laissez vide si vous ne voulez pas la changer"} /></label>
          <label className="wide">{isArabic ? "تأكيد كلمة المرور الجديدة" : "Confirmer le nouveau mot de passe"}<input name="passwordConfirmation" type="password" minLength={6} placeholder={isArabic ? "أعد كتابة كلمة المرور الجديدة" : "Retapez le nouveau mot de passe"} /></label>
          <div className="cooperative-form-actions wide">
            <a href="/mon-dossier">{isArabic ? "العودة إلى ملفي" : "Retour à mon dossier"}</a>
            <button disabled={saving}>{saving ? (isArabic ? "جاري الحفظ..." : "Enregistrement...") : (isArabic ? "حفظ التغييرات" : "Enregistrer les modifications")}</button>
          </div>
          {message && <p className="form-message wide">{message}</p>}
        </form>
      </section>
    </div>
  </main>;
}

export default function ProfilePage() {
  return <RoleGate role="cooperative"><ProfileContent /></RoleGate>;
}
