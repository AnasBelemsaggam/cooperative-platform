"use client";

import { useMemo, useState } from "react";

import { AccountLink } from "@/features/auth/account-link";
import { LanguageToggle } from "@/features/i18n/language-toggle";
import { useLanguage } from "@/features/i18n/use-language";
import { officialDocuments } from "@/features/portal/document-data";
import type { OfficialDocument } from "@/types/api";

type DocumentDetails = {
  titleFr: string;
  titleAr: string;
  descriptionFr: string;
  descriptionAr: string;
  stepFr: string;
  stepAr: string;
  useFr: string;
  useAr: string;
  typeFr: string;
  typeAr: string;
  required: boolean;
};

const documentDetails: DocumentDetails[] = [
  {
    titleFr: "Procédure de création",
    titleAr: "مسطرة إنشاء التعاونية",
    descriptionFr: "Résumé des étapes officielles pour créer une coopérative et préparer le dossier juridique.",
    descriptionAr: "ملخص المراحل الرسمية لإنشاء التعاونية وتحضير الملف القانوني.",
    stepFr: "Avant le dépôt",
    stepAr: "قبل الإيداع",
    useFr: "À lire avant de commencer pour comprendre l’ordre des démarches et les pièces à prévoir.",
    useAr: "تستعمل قبل البداية لفهم ترتيب المراحل والوثائق التي يجب تحضيرها.",
    typeFr: "Guide de procédure",
    typeAr: "دليل المسطرة",
    required: false,
  },
  {
    titleFr: "Demande d’approbation de la dénomination",
    titleAr: "طلب المصادقة على التسمية",
    descriptionFr: "Formulaire pour proposer le nom de la coopérative avant la constitution du dossier.",
    descriptionAr: "استمارة لاقتراح اسم التعاونية قبل إعداد ملف التأسيس.",
    stepFr: "Réservation du nom",
    stepAr: "حجز الاسم",
    useFr: "À remplir avec les propositions de nom, le secteur, la province et les informations du demandeur.",
    useAr: "تملأ باقتراحات الاسم، القطاع، الإقليم، ومعلومات مقدم الطلب.",
    typeFr: "Formulaire",
    typeAr: "استمارة",
    required: true,
  },
  {
    titleFr: "Statut type d’une coopérative",
    titleAr: "النظام الأساسي النموذجي للتعاونية",
    descriptionFr: "Modèle de statuts pour définir les règles internes, le capital, les membres et la gouvernance.",
    descriptionAr: "نموذج للنظام الأساسي يحدد القواعد الداخلية، رأس المال، الأعضاء والتسيير.",
    stepFr: "Constitution du dossier",
    stepAr: "تكوين الملف",
    useFr: "À adapter avec les informations de la coopérative avant signature par les membres fondateurs.",
    useAr: "يعدل بمعلومات التعاونية قبل توقيعه من طرف الأعضاء المؤسسين.",
    typeFr: "Modèle",
    typeAr: "نموذج",
    required: true,
  },
  {
    titleFr: "Guide des documents des coopératives",
    titleAr: "دليل وثائق التعاونيات",
    descriptionFr: "Guide pour vérifier les registres, PV, assemblées, documents de gestion et pièces de suivi.",
    descriptionAr: "دليل للتحقق من السجلات، المحاضر، الجموع العامة ووثائق التسيير والتتبع.",
    stepFr: "Gestion et suivi",
    stepAr: "التسيير والتتبع",
    useFr: "À consulter après ou pendant la création pour garder un dossier administratif bien organisé.",
    useAr: "يستعمل أثناء أو بعد الإنشاء للحفاظ على ملف إداري منظم.",
    typeFr: "Guide",
    typeAr: "دليل",
    required: false,
  },
];

const labels = {
  fr: {
    home: "Accueil",
    create: "Créer ma coopérative",
    exhibitions: "Expositions",
    space: "Mon espace",
    kicker: "CENTRE DOCUMENTAIRE",
    title: "Les documents utiles pour préparer votre dossier.",
    intro:
      "Retrouvez les formulaires, modèles et guides officiels avec une explication claire de leur rôle dans le parcours de création.",
    search: "Rechercher un document, une étape, un formulaire...",
    all: "Tous",
    required: "Obligatoire",
    helpful: "Utile",
    available: "documents disponibles",
    step: "Étape",
    usage: "Quand l’utiliser",
    format: "Format",
    open: "Ouvrir le document",
    noResult: "Aucun document ne correspond à votre recherche.",
    checklistKicker: "AIDE AU CHOIX",
    checklistTitle: "Quel document me faut-il ?",
    checklistIntro: "Cette liste aide la coopérative à trouver rapidement le bon document selon son besoin.",
    checklist: [
      ["Je veux commencer la création", "Lisez la procédure de création."],
      ["Je veux réserver le nom", "Téléchargez la demande d’approbation de la dénomination."],
      ["Je prépare les règles de la coopérative", "Utilisez le statut type et adaptez-le à votre cas."],
      ["Je veux organiser mes documents", "Consultez le guide des documents des coopératives."],
    ],
    tipTitle: "Conseil pratique",
    tip:
      "Gardez une version numérique claire de chaque document signé. Cela facilite les corrections, le suivi du dossier et la communication avec l’administration.",
    processTitle: "Une lecture plus simple du dossier administratif",
    processText: "Les documents sont organisés par usage : comprendre la procédure, réserver le nom, préparer les statuts et suivre la gestion.",
    footerLinks: ["Accueil", "Créer une demande", "Expositions"],
  },
  ar: {
    home: "الرئيسية",
    create: "إنشاء تعاونية",
    exhibitions: "المعارض",
    space: "فضائي",
    kicker: "مركز الوثائق",
    title: "وثائق تساعدكم على إعداد ملف التعاونية.",
    intro:
      "تجدون هنا الاستمارات والنماذج والدلائل الرسمية مع شرح واضح لدور كل وثيقة في مراحل إنشاء التعاونية.",
    search: "ابحث عن وثيقة، مرحلة، أو استمارة...",
    all: "الكل",
    required: "ضرورية",
    helpful: "مساعدة",
    available: "وثائق متاحة",
    step: "المرحلة",
    usage: "متى تستعمل",
    format: "الصيغة",
    open: "فتح الوثيقة",
    noResult: "لا توجد وثائق مطابقة للبحث.",
    checklistKicker: "مساعدة في الاختيار",
    checklistTitle: "أي وثيقة أحتاج؟",
    checklistIntro: "هذه القائمة تساعد التعاونية على الوصول بسرعة إلى الوثيقة المناسبة حسب الحاجة.",
    checklist: [
      ["أريد بدء الإنشاء", "اطلع على مسطرة إنشاء التعاونية."],
      ["أريد حجز الاسم", "حمل طلب المصادقة على التسمية."],
      ["أحضر قواعد التعاونية", "استعمل النظام الأساسي النموذجي وعدله حسب الحالة."],
      ["أريد تنظيم الوثائق", "استعمل دليل وثائق التعاونيات."],
    ],
    tipTitle: "نصيحة عملية",
    tip:
      "احتفظوا بنسخة رقمية واضحة من كل وثيقة موقعة. هذا يسهل التصحيح، تتبع الملف، والتواصل مع الإدارة.",
    processTitle: "قراءة أسهل للملف الإداري",
    processText: "تم تنظيم الوثائق حسب الاستعمال: فهم المسطرة، حجز الاسم، إعداد النظام الأساسي وتتبع التسيير.",
    footerLinks: ["الرئيسية", "إنشاء طلب", "المعارض"],
  },
};

function getDetails(document: OfficialDocument, index: number) {
  const normalized = `${document.title} ${document.category}`.toLowerCase();
  if (normalized.includes("dénomination") || normalized.includes("denomination")) return documentDetails[1];
  if (normalized.includes("statut")) return documentDetails[2];
  if (normalized.includes("guide")) return documentDetails[3];
  if (normalized.includes("proc")) return documentDetails[0];
  return documentDetails[index] ?? documentDetails[0];
}

export function DocumentLibrary({ documents = officialDocuments }: { documents?: OfficialDocument[] }) {
  const { isArabic } = useLanguage();
  const t = isArabic ? labels.ar : labels.fr;
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const enrichedDocuments = useMemo(
    () =>
      documents.map((document, index) => {
        const details = getDetails(document, index);
        return {
          ...document,
          details,
          titleLabel: isArabic ? details.titleAr : details.titleFr,
          descriptionLabel: isArabic ? details.descriptionAr : details.descriptionFr,
          stepLabel: isArabic ? details.stepAr : details.stepFr,
          useLabel: isArabic ? details.useAr : details.useFr,
          typeLabel: isArabic ? details.typeAr : details.typeFr,
        };
      }),
    [documents, isArabic],
  );

  const categories = useMemo(() => {
    const uniqueCategories = Array.from(new Set(documents.map((document) => document.category).filter(Boolean)));
    return ["all", ...uniqueCategories];
  }, [documents]);

  const filteredDocuments = enrichedDocuments.filter((document) => {
    const searchable = [
      document.title,
      document.description,
      document.category,
      document.meta,
      document.titleLabel,
      document.descriptionLabel,
      document.stepLabel,
      document.useLabel,
      document.typeLabel,
    ]
      .join(" ")
      .toLowerCase();

    const matchesQuery = searchable.includes(query.trim().toLowerCase());
    const matchesCategory = category === "all" || document.category === category;
    return matchesQuery && matchesCategory;
  });

  return (
    <div className="library-page document-center-page" dir={isArabic ? "rtl" : "ltr"}>
      <header className="subpage-header">
        <a href="/" className="subpage-brand">
          <span className="brand-mark">
            <i />
            <i />
            <i />
          </span>
          <strong>Taâwoun</strong>
        </a>
        <nav>
          <a href="/">{t.home}</a>
          <a href="/creer">{t.create}</a>
          <a href="/expositions">{t.exhibitions}</a>
          <AccountLink className="subpage-space">
            {t.space}
          </AccountLink>
          <LanguageToggle className="subpage-language" />
        </nav>
      </header>

      <section className="document-center-hero">
        <div>
          <p>{t.kicker}</p>
          <h1>{t.title}</h1>
          <span>{t.intro}</span>
        </div>
        <div className="document-hero-stack">
          <aside>
            <strong>{documents.length}</strong>
            <span>{t.available}</span>
          </aside>
          <figure className="document-hero-image" aria-label={isArabic ? "وثائق وأدلة التعاونيات" : "Documents et guides coopératifs"}>
            <figcaption>{t.processTitle}</figcaption>
          </figure>
        </div>
      </section>

      <main className="library-content document-center-content">
        <section className="document-finder-panel">
          <label className="document-search-box">
            <span>⌕</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.search} />
          </label>

          <div className="document-category-pills" aria-label="Catégories">
            {categories.map((item) => (
              <button
                type="button"
                className={category === item ? "active" : ""}
                onClick={() => setCategory(item)}
                key={item}
              >
                {item === "all" ? t.all : item}
              </button>
            ))}
          </div>
        </section>

        <section className="document-process-banner">
          <div>
            <strong>{t.processTitle}</strong>
            <p>{t.processText}</p>
          </div>
          <span>PDF</span>
        </section>

        <section className="document-card-grid">
          {filteredDocuments.map((document, index) => (
            <article className="document-card" key={`${document.title}-${index}`}>
              <div className="document-card-top">
                <span>{document.typeLabel}</span>
                <b>{document.details.required ? t.required : t.helpful}</b>
              </div>
              <h2>{document.titleLabel}</h2>
              <p>{document.descriptionLabel}</p>

              <dl>
                <div>
                  <dt>{t.step}</dt>
                  <dd>{document.stepLabel}</dd>
                </div>
                <div>
                  <dt>{t.usage}</dt>
                  <dd>{document.useLabel}</dd>
                </div>
                <div>
                  <dt>{t.format}</dt>
                  <dd>{document.meta}</dd>
                </div>
              </dl>

              <a href={document.file} target="_blank" rel="noreferrer">
                {t.open} <span>↗</span>
              </a>
            </article>
          ))}
        </section>

        {filteredDocuments.length === 0 ? <p className="document-empty-state">{t.noResult}</p> : null}

        <section className="document-checklist-panel">
          <div>
            <p>{t.checklistKicker}</p>
            <h2>{t.checklistTitle}</h2>
            <span>{t.checklistIntro}</span>
          </div>
          <div className="document-checklist-list">
            {t.checklist.map(([title, text], index) => (
              <article key={title}>
                <b>{String(index + 1).padStart(2, "0")}</b>
                <div>
                  <strong>{title}</strong>
                  <p>{text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="library-note document-center-note">
          <span>✓</span>
          <div>
            <strong>{t.tipTitle}</strong>
            <p>{t.tip}</p>
          </div>
        </section>
      </main>

      <footer className="public-footer">
        <a href="/" className="public-footer-brand">
          <span className="brand-mark" />
          <span><strong>Taâwoun</strong><small>{isArabic ? "تعاونيات المغرب" : "Coopératives du Maroc"}</small></span>
        </a>
        <p>{t.tip}</p>
        <nav>
          <a href="/">{t.footerLinks[0]}</a>
          <a href="/creer">{t.footerLinks[1]}</a>
          <a href="/expositions">{t.footerLinks[2]}</a>
        </nav>
      </footer>
    </div>
  );
}
