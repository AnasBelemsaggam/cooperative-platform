"use client";

import Link from "next/link";
import { LanguageToggle } from "@/features/i18n/language-toggle";
import { useLanguage } from "@/features/i18n/use-language";
import { CooperativeRequestForm } from "@/features/portal/components/cooperative-request-form";
import { CooperativeNotificationBell } from "@/features/portal/components/cooperative-notification-bell";
import { creationSteps } from "@/features/portal/document-data";

const arabicSteps = [
  { title: "اختيار التسمية", detail: "حضّر ثلاثة أسماء مقترحة واطلب الموافقة على التسمية.", documents: ["طلب الموافقة على التسمية", "ثلاثة اقتراحات للأسماء", "نسخة من بطاقة التعريف"] },
  { title: "إعداد الملف القانوني", detail: "اجمع معلومات المؤسسين، الحصص، النشاط، ومشروع النظام الأساسي.", documents: ["مشروع النظام الأساسي", "لائحة الأعضاء", "محضر الجمع العام التأسيسي"] },
  { title: "الجمع العام التأسيسي", detail: "يصادق الأعضاء على النظام الأساسي وينتخبون أجهزة التسيير.", documents: ["محضر الجمع العام", "لائحة الحضور", "تشكيلة أجهزة التسيير"] },
  { title: "إيداع الملف", detail: "أودع الملف لدى الجهة المختصة وتابع الملاحظات.", documents: ["وصل الإيداع", "نسخ الوثائق", "طلب التسجيل"] },
  { title: "التسجيل", detail: "بعد قبول الملف يتم تسجيل التعاونية وإتمام المسطرة.", documents: ["طلب التسجيل", "الوثائق القانونية", "شهادة التسمية"] },
  { title: "الانطلاق والتدبير", detail: "ابدأ التسيير المنظم واحرص على السجلات والوثائق الإدارية.", documents: ["السجلات القانونية", "وثائق المحاسبة", "محاضر الاجتماعات"] },
];

export function CreationGuide() {
  const { isArabic } = useLanguage();
  const steps = isArabic ? arabicSteps.map((step, index) => ({ ...step, number: index + 1 })) : creationSteps;
  const finalList = isArabic
    ? ["النظام الأساسي موقع ومصادق عليه", "لائحة الأعضاء والحصص المكتتبة", "نسخ بطائق التعريف", "هوية أجهزة التسيير", "شهادة بنكية لرأس المال", "وصل السلطة المحلية", "شهادة التسمية"]
    : ["Statuts signés et approuvés", "Liste des membres et parts souscrites", "Copies des pièces d’identité", "Identité des organes de gestion", "Certificat bancaire du capital", "Récépissé de l’autorité locale", "Attestation de dénomination"];

  return <div className="guide-page" dir={isArabic ? "rtl" : "ltr"}>
    <header className="subpage-header">
      <a href="/" className="subpage-brand"><span className="brand-mark"><i/><i/><i/></span><strong>Taâwoun</strong></a>
      <nav>
        <a href="/">{isArabic ? "الرئيسية" : "Accueil"}</a>
        <a href="/documents">{isArabic ? "الوثائق الرسمية" : "Documents officiels"}</a>
        <a href="/expositions">{isArabic ? "المعارض" : "Expositions"}</a>
        <Link className="subpage-space" href="/mon-dossier">{isArabic ? "فضائي" : "Mon espace"}</Link>
        <CooperativeNotificationBell />
        <LanguageToggle className="subpage-language"/>
      </nav>
    </header>

    <section className="guide-hero">
      <div>
        <p>{isArabic ? "دليل الإنشاء" : "GUIDE DE CRÉATION"}</p>
        <h1>{isArabic ? "أنشئ تعاونيتك، خطوة بخطوة." : <>Créez votre coopérative,<br/>une étape à la fois.</>}</h1>
        <span>{isArabic ? "مسار عملي مبني على المسطرة الرسمية والقانون رقم 112.12 المتعلق بالتعاونيات." : "Un parcours pratique établi à partir de la procédure officielle et de la loi n° 112.12 relative aux coopératives."}</span>
      </div>
      <aside>
        <strong>{isArabic ? "قبل البداية" : "Avant de commencer"}</strong>
        <ul>
          <li>{isArabic ? "حضّر ثلاثة اقتراحات للتسمية" : "Préparez trois propositions de nom"}</li>
          <li>{isArabic ? "حدد الأعضاء المؤسسين" : "Identifiez les membres fondateurs"}</li>
          <li>{isArabic ? "حدد القطاع والهدف الرئيسي" : "Définissez le secteur et l’objectif principal"}</li>
        </ul>
        <a href="/documents/procedure-creation-cooperative.pdf" target="_blank">{isArabic ? "تحميل المسطرة PDF →" : "Télécharger la procédure PDF →"}</a>
      </aside>
    </section>

    <main className="guide-content">
      <CooperativeRequestForm />

      <div className="guide-intro">
        <div><p>{isArabic ? "مسارك" : "VOTRE PARCOURS"}</p><h2>{isArabic ? "المراحل الرسمية الست" : "Les 6 étapes officielles"}</h2></div>
        <span>{isArabic ? "المراحل والوثائق أسفله مبسطة لمساعدة التعاونية، ويجب دائما التأكد من المتطلبات لدى المصلحة المختصة." : "Les délais et pièces ci-dessous proviennent des documents transmis. Vérifiez toujours les exigences auprès du service compétent avant le dépôt."}</span>
      </div>

      <div className="official-timeline">
        {steps.map((step, index) => (
          <article key={step.number}>
            <div className="timeline-number"><span>{step.number}</span>{index < steps.length - 1 && <i/>}</div>
            <div className="timeline-card">
              <div className="timeline-title">
                <div><small>{isArabic ? "المرحلة" : "ÉTAPE"} {step.number}</small><h3>{step.title}</h3><p>{step.detail}</p></div>
                {index === 0 && <b>{isArabic ? "الأجل: يومان" : "DÉLAI : 2 JOURS"}</b>}
                {index === 2 && <b>{isArabic ? "الأجل: 5 أيام" : "DÉLAI : 5 JOURS"}</b>}
              </div>
              <div className="document-checklist"><strong>{isArabic ? "وثائق للتحضير" : "Pièces à préparer"}</strong><ul>{step.documents.map(document => <li key={document}><span>✓</span>{document}</li>)}</ul></div>
              {index === 0 && <div className="step-downloads"><a href="/documents/demande-approbation-denomination.pdf" target="_blank"><span>PDF</span><div><strong>{isArabic ? "طلب الموافقة" : "Demande d’approbation"}</strong><small>{isArabic ? "نموذج رسمي · صفحتان" : "Formulaire officiel · 2 pages"}</small></div><b>↗</b></a></div>}
              {index === 1 && <div className="step-downloads"><a href="/documents/statut-type-cooperative.pdf" target="_blank"><span>PDF</span><div><strong>{isArabic ? "النظام الأساسي النموذجي" : "Statut type"}</strong><small>{isArabic ? "نموذج رسمي · 7 صفحات" : "Modèle officiel · 7 pages"}</small></div><b>↗</b></a></div>}
            </div>
          </article>
        ))}
      </div>

      <section className="legal-dossier">
        <div><p>{isArabic ? "اللائحة النهائية" : "CHECKLIST FINALE"}</p><h2>{isArabic ? "الملف القانوني" : "Le dossier juridique"}</h2><span>{isArabic ? "قبل الإيداع، تأكد من جمع كل العناصر المطلوبة." : "Avant le dépôt, vérifiez que votre dossier rassemble tous les éléments requis."}</span></div>
        <div className="dossier-grid">{finalList.map((item,index)=><span key={item}><b>{String(index+1).padStart(2,"0")}</b>{item}</span>)}</div>
      </section>

      <section className="guide-cta">
        <div><p>{isArabic ? "جاهز للبدء؟" : "PRÊT À COMMENCER ?"}</p><h2>{isArabic ? "حضّر أول طلب لك." : "Préparez votre première demande."}</h2><span>{isArabic ? "شهادة التسمية صالحة لمدة 60 يوما ابتداء من تاريخ تسليمها." : "L’attestation de dénomination est valable 60 jours à compter de sa délivrance."}</span></div>
        <a href="/documents/demande-approbation-denomination.pdf" target="_blank">{isArabic ? "تحميل النموذج ↗" : "Télécharger le formulaire ↗"}</a>
      </section>
    </main>
  </div>;
}
