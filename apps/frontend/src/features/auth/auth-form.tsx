"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { saveSession } from "@/features/auth/auth-session";
import { LanguageToggle } from "@/features/i18n/language-toggle";
import { useLanguage } from "@/features/i18n/use-language";
import { api } from "@/lib/api/client";
import type { ApiResponse, AuthPayload } from "@/types/api";

const copy = {
  fr: {
    loginTag: "CONNEXION",
    registerTag: "INSCRIPTION",
    loginTitle: "Bienvenue sur Taâwoun.",
    registerTitle: "Créer un compte.",
    loginIntro: "Connectez-vous pour accéder à votre espace.",
    registerIntro: "Créez votre compte pour déposer et suivre une demande.",
    note: "Ce formulaire crée un compte coopératif. L’accès administration est réservé aux comptes internes.",
    fullName: "Nom complet",
    phone: "Téléphone",
    password: "Mot de passe",
    passwordConfirmation: "Confirmer le mot de passe",
    email: "Email",
    wait: "Veuillez patienter...",
    loginButton: "Se connecter",
    registerButton: "Créer le compte",
    createAccount: "Créer un compte",
    already: "J’ai déjà un compte",
    home: "Retour à l’accueil",
    showcaseTag: "VOTRE ESPACE COOPÉRATIVE",
    showcaseTitle: "Vos démarches, simplement.",
    showcaseText: "Créez votre demande, ajoutez vos documents et suivez son traitement depuis un espace unique.",
    benefitOne: "Dossier accessible à tout moment",
    benefitTwo: "Suivi clair de chaque étape",
    benefitThree: "Service disponible en français et en arabe",
    emailPlaceholder: "exemple@email.com",
    passwordPlaceholder: "6 caractères minimum",
    fallbackError: "Action impossible.",
  },
  ar: {
    loginTag: "تسجيل الدخول",
    registerTag: "إنشاء حساب",
    loginTitle: "مرحبا بك في تعاوُن.",
    registerTitle: "إنشاء حساب.",
    loginIntro: "سجّل الدخول للوصول إلى فضائك.",
    registerIntro: "أنشئ حسابا لإيداع وتتبع طلبك.",
    note: "هذا النموذج ينشئ حسابا تعاونيا. فضاء الإدارة مخصص للحسابات الداخلية.",
    fullName: "الاسم الكامل",
    phone: "الهاتف",
    password: "كلمة المرور",
    passwordConfirmation: "تأكيد كلمة المرور",
    email: "البريد الإلكتروني",
    wait: "يرجى الانتظار...",
    loginButton: "تسجيل الدخول",
    registerButton: "إنشاء الحساب",
    createAccount: "إنشاء حساب",
    already: "لدي حساب بالفعل",
    home: "العودة إلى الصفحة الرئيسية",
    showcaseTag: "فضاء التعاونية",
    showcaseTitle: "مساطر تعاونيتك بكل بساطة.",
    showcaseText: "أنشئ طلبك، أضف وثائقك وتابع مراحل معالجته من فضاء واحد.",
    benefitOne: "ملف متاح في أي وقت",
    benefitTwo: "تتبع واضح لكل مرحلة",
    benefitThree: "الخدمة متاحة بالعربية والفرنسية",
    emailPlaceholder: "exemple@email.com",
    passwordPlaceholder: "6 أحرف على الأقل",
    fallbackError: "تعذر تنفيذ العملية.",
  },
};

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const { language, isArabic, hydrated } = useLanguage();
  const t = copy[language];
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/mon-dossier";
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const form = new FormData(event.currentTarget);
    const body = Object.fromEntries(form.entries());

    try {
      const response = await api.post<ApiResponse<AuthPayload>>(`/auth/${mode}`, body);
      saveSession(response.data);
      router.replace(response.data.user.role === "admin" ? "/dashboard" : safeNext);
    } catch (exception) {
      setError(exception instanceof Error ? exception.message : t.fallbackError);
    } finally {
      setLoading(false);
    }
  }

  const switchHref = mode === "login"
    ? `/register${next ? `?next=${encodeURIComponent(next)}` : ""}`
    : `/login${next ? `?next=${encodeURIComponent(next)}` : ""}`;

  if (!hydrated) {
    return <div className="auth-card auth-card-loading" aria-label="loading">...</div>;
  }

  return <form className={`auth-card auth-card-${mode}`} dir={isArabic ? "rtl" : "ltr"} onSubmit={submit}>
    <aside className="auth-showcase">
      <a className="auth-brand" href="/" aria-label={t.home}>
        <span className="auth-logo" aria-hidden="true" />
        <span><strong>Taâwoun</strong><small>{isArabic ? "تعاونيات المغرب" : "Coopératives du Maroc"}</small></span>
      </a>
      <div className="auth-showcase-copy">
        <p>{t.showcaseTag}</p>
        <h2>{t.showcaseTitle}</h2>
        <span>{t.showcaseText}</span>
        <ul>
          <li>{t.benefitOne}</li>
          <li>{t.benefitTwo}</li>
          <li>{t.benefitThree}</li>
        </ul>
      </div>
      <div className="auth-showcase-art" aria-hidden="true">
        <span className="auth-art-card auth-art-main"><i /><b>COOP</b><small>{isArabic ? "تتبع الملف" : "Suivi du dossier"}</small></span>
        <span className="auth-art-card auth-art-progress"><b>68%</b><small>{isArabic ? "اكتمال الملف" : "Dossier complété"}</small></span>
        <span className="auth-art-check">✓</span>
      </div>
    </aside>

    <section className="auth-form-panel">
      <div className="auth-form-top">
        <a href="/">{t.home}</a>
        <LanguageToggle />
      </div>
      <div className="auth-heading">
        <p>{mode === "login" ? t.loginTag : t.registerTag}</p>
        <h1>{mode === "login" ? t.loginTitle : t.registerTitle}</h1>
        <span>{mode === "login" ? t.loginIntro : t.registerIntro}</span>
      </div>

      <div className="auth-fields">
        {mode === "register" && <label>{t.fullName}<input name="fullName" autoComplete="name" required /></label>}
        <label>{t.email}<input name="email" type="email" autoComplete="email" placeholder={t.emailPlaceholder} required /></label>
        {mode === "register" && <label>{t.phone}<input name="phone" type="tel" autoComplete="tel" /></label>}
        <label>{t.password}<input name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder={t.passwordPlaceholder} minLength={6} required /></label>
        {mode === "register" && <label>{t.passwordConfirmation}<input name="passwordConfirmation" type="password" autoComplete="new-password" minLength={6} required /></label>}
      </div>

      {error && <div className="form-error">{error}</div>}
      <button className="auth-submit" disabled={loading}>{loading ? t.wait : mode === "login" ? t.loginButton : t.registerButton}</button>
      <div className="auth-separator"><span /></div>
      <a className="auth-switch" href={switchHref}>{mode === "login" ? t.createAccount : t.already}</a>
    </section>
  </form>;
}
