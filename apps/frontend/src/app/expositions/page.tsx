"use client";

import { useEffect, useMemo, useState } from "react";

import { AccountLink } from "@/features/auth/account-link";
import { LanguageToggle } from "@/features/i18n/language-toggle";
import { useLanguage } from "@/features/i18n/use-language";
import { api } from "@/lib/api/client";
import type { ApiResponse, ExhibitionAgenda } from "@/types/api";

const fallbackAgenda: ExhibitionAgenda = {
  featured: {
    id: 1,
    slug: "marche-produits-terroir-ouarzazate-2026",
    title: "Marché des produits du terroir",
    titleAr: "معرض المنتجات المجالية",
    location: "Ouarzazate",
    locationAr: "ورزازات",
    region: "Drâa-Tafilalet",
    regionAr: "درعة تافيلالت",
    period: "Automne 2026",
    periodAr: "خريف 2026",
    category: "Agriculture & terroir",
    categoryAr: "الفلاحة والمنتجات المجالية",
    summary: "Une vitrine régionale pour le miel, les dattes, le safran, les huiles et les produits transformés.",
    summaryAr: "فضاء جهوي للعسل والتمور والزعفران والزيوت والمنتجات المحولة.",
    audience: "Acheteurs, hôtels, restaurants, distributeurs et visiteurs grand public.",
    audienceAr: "المشترون، الفنادق، المطاعم، الموزعون والزوار.",
    status: "open",
    standApplicationsCloseAt: "2026-09-15",
    featured: true,
  },
  items: [
    {
      id: 1,
      slug: "marche-produits-terroir-ouarzazate-2026",
      title: "Marché des produits du terroir",
      titleAr: "معرض المنتجات المجالية",
      location: "Ouarzazate",
      locationAr: "ورزازات",
      region: "Drâa-Tafilalet",
      regionAr: "درعة تافيلالت",
      period: "Automne 2026",
      periodAr: "خريف 2026",
      category: "Agriculture & terroir",
      categoryAr: "الفلاحة والمنتجات المجالية",
      summary: "Une vitrine régionale pour le miel, les dattes, le safran, les huiles et les produits transformés.",
      summaryAr: "فضاء جهوي للعسل والتمور والزعفران والزيوت والمنتجات المحولة.",
      audience: "Acheteurs, hôtels, restaurants, distributeurs et visiteurs grand public.",
      audienceAr: "المشترون، الفنادق، المطاعم، الموزعون والزوار.",
      status: "open",
      standApplicationsCloseAt: "2026-09-15",
      featured: true,
    },
    {
      id: 2,
      slug: "rencontre-artisanes-marrakech-2026",
      title: "Rencontre des artisanes",
      titleAr: "لقاء الصانعات التقليديات",
      location: "Marrakech",
      locationAr: "مراكش",
      region: "Marrakech-Safi",
      regionAr: "مراكش آسفي",
      period: "Programmation à venir",
      periodAr: "برمجة قادمة",
      category: "Artisanat",
      categoryAr: "الصناعة التقليدية",
      summary: "Un événement dédié au textile, à la décoration, à la vannerie et aux savoir-faire féminins.",
      summaryAr: "حدث مخصص للنسيج والديكور والخوص والمعارف النسائية.",
      audience: "Boutiques, concept stores, designers, touristes et partenaires institutionnels.",
      audienceAr: "المتاجر، المصممون، السياح والشركاء المؤسساتيون.",
      status: "planned",
      standApplicationsCloseAt: null,
      featured: false,
    },
    {
      id: 3,
      slug: "forum-cooperatif-regional-agadir-2026",
      title: "Forum coopératif régional",
      titleAr: "المنتدى الجهوي للتعاونيات",
      location: "Agadir",
      locationAr: "أكادير",
      region: "Souss-Massa",
      regionAr: "سوس ماسة",
      period: "Programmation à venir",
      periodAr: "برمجة قادمة",
      category: "Multi-secteurs",
      categoryAr: "متعدد القطاعات",
      summary: "Stands, rencontres B2B, ateliers de gestion et opportunités commerciales pour les coopératives.",
      summaryAr: "أروقة ولقاءات مهنية وورشات تدبير وفرص تجارية للتعاونيات.",
      audience: "Coopératives, acheteurs professionnels, institutions, financeurs et médias locaux.",
      audienceAr: "التعاونيات، المشترون المهنيون، المؤسسات ووسائل الإعلام المحلية.",
      status: "planned",
      standApplicationsCloseAt: null,
      featured: false,
    },
  ],
  benefits: [
    { title: "Vendre directement", description: "Présenter les produits, tester les prix et recevoir des avis clients." },
    { title: "Trouver des partenaires", description: "Créer des contacts avec acheteurs, distributeurs et institutions." },
    { title: "Valoriser le territoire", description: "Raconter l’origine du produit, le savoir-faire et l’impact social." },
    { title: "Préparer la croissance", description: "Revenir avec des commandes, des remarques et un réseau plus fort." },
  ],
};

const arBenefits = [
  { title: "البيع المباشر", description: "عرض المنتجات واختبار الأثمنة والحصول على آراء الزبناء." },
  { title: "إيجاد شركاء", description: "بناء علاقات مع المشترين والموزعين والمؤسسات الداعمة." },
  { title: "إبراز المجال", description: "تقديم أصل المنتج والمعرفة المحلية والأثر الاجتماعي." },
  { title: "تحضير النمو", description: "العودة بطلبات وملاحظات وشبكة مهنية أقوى." },
];

const fallbackEventImages: Record<string, string> = {
  "marche-produits-terroir-ouarzazate-2026": "/images/exhibitions/ouarzazate-market.png",
  "rencontre-artisanes-marrakech-2026": "/images/exhibitions/marrakech-artisans.png",
  "forum-cooperatif-regional-agadir-2026": "/images/exhibitions/agadir-forum.png",
};

const copy = {
  fr: {
    home: "Accueil",
    create: "Créer ma coopérative",
    documents: "Documents utiles",
    space: "Mon espace",
    kicker: "EXPOSITIONS & MARCHÉS",
    title: "Trouver les bons événements pour présenter vos produits.",
    intro:
      "Un espace pratique pour repérer les expositions, comprendre leur intérêt commercial et préparer une participation professionnelle.",
    search: "Rechercher par ville, région, produit ou événement...",
    all: "Tous",
    openOnly: "Participation ouverte",
    plannedOnly: "À suivre",
    featured: "Événement recommandé",
    deadline: "Clôture des demandes",
    audience: "Public ciblé",
    agenda: "AGENDA",
    agendaTitle: "Événements à surveiller",
    agendaText: "Chaque événement peut aider la coopérative à vendre, rencontrer des partenaires et mieux faire connaître ses produits.",
    open: "Participation ouverte",
    planned: "À suivre",
    prepare: "Préparer ma participation",
    follow: "Suivre la programmation",
    noResult: "Aucun événement ne correspond à votre recherche.",
    preparation: "PRÉPARATION",
    preparationTitle: "Avant le stand, préparez l’essentiel.",
    preparationText:
      "Une bonne participation commence avec des produits bien présentés, des prix clairs, des photos, une histoire courte de la coopérative et des documents administratifs prêts.",
    next: "PROCHAINE ÉTAPE",
    nextTitle: "Compléter le dossier et les supports produits.",
    nextText: "Avant de demander une participation, vérifiez les informations de la coopérative et préparez les documents utiles.",
    folder: "Ouvrir mon dossier",
    docs: "Documents utiles",
    footerText: "Les expositions aident les coopératives à tester leurs produits, rencontrer des acheteurs et construire une présence commerciale plus forte.",
  },
  ar: {
    home: "الرئيسية",
    create: "إنشاء تعاونية",
    documents: "الوثائق المفيدة",
    space: "فضائي",
    kicker: "المعارض والأسواق",
    title: "اعثروا على الأحداث المناسبة لتقديم منتجاتكم.",
    intro:
      "فضاء عملي يساعد التعاونيات على معرفة المعارض المفيدة، فهم فرصها التجارية، والتحضير لمشاركة أكثر مهنية.",
    search: "ابحث بالمدينة، الجهة، المنتج أو اسم الحدث...",
    all: "الكل",
    openOnly: "المشاركة مفتوحة",
    plannedOnly: "قيد البرمجة",
    featured: "حدث مقترح",
    deadline: "آخر أجل للطلبات",
    audience: "الفئة المستهدفة",
    agenda: "البرنامج",
    agendaTitle: "أحداث يجب تتبعها",
    agendaText: "كل حدث يمكن أن يمنح التعاونية فرصة للبيع، لقاء شركاء، والتعريف أكثر بمنتجاتها.",
    open: "المشاركة مفتوحة",
    planned: "قيد البرمجة",
    prepare: "تحضير المشاركة",
    follow: "تتبع البرمجة",
    noResult: "لا يوجد حدث مطابق للبحث.",
    preparation: "التحضير",
    preparationTitle: "قبل الرواق، حضّروا الأساسيات.",
    preparationText:
      "المشاركة الجيدة تبدأ بمنتجات منظمة، أثمنة واضحة، صور جيدة، قصة قصيرة للتعاونية ووثائق إدارية جاهزة.",
    next: "الخطوة التالية",
    nextTitle: "إكمال الملف ووسائل تقديم المنتجات.",
    nextText: "قبل طلب المشاركة، تحققوا من معلومات التعاونية وحضّروا الوثائق المفيدة.",
    folder: "فتح ملفي",
    docs: "الوثائق المفيدة",
    footerText: "تساعد المعارض التعاونيات على اختبار منتجاتها، لقاء المشترين، وبناء حضور تجاري أقوى.",
  },
};

export default function ExhibitionsPage() {
  const { isArabic, hydrated } = useLanguage();
  const [agenda, setAgenda] = useState<ExhibitionAgenda>(fallbackAgenda);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const t = isArabic ? copy.ar : copy.fr;

  useEffect(() => {
    api
      .get<ApiResponse<ExhibitionAgenda>>("/exhibitions")
      .then((response) => setAgenda(response.data))
      .catch(() => setAgenda(fallbackAgenda));
  }, []);

  const filteredEvents = useMemo(
    () =>
      agenda.items.filter((event) => {
        const searchable = [
          event.title,
          event.titleAr,
          event.location,
          event.locationAr,
          event.region,
          event.regionAr,
          event.period,
          event.periodAr,
          event.category,
          event.categoryAr,
          event.summary,
          event.summaryAr,
          event.audience,
          event.audienceAr,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        const matchesQuery = searchable.includes(query.trim().toLowerCase());
        const matchesStatus = status === "all" || event.status === status;
        return matchesQuery && matchesStatus;
      }),
    [agenda.items, query, status],
  );

  if (!hydrated) return null;

  const featured = (agenda.featured ?? fallbackAgenda.items[0])!;
  const featuredTitle = isArabic ? featured.titleAr || featured.title : featured.title;
  const featuredSummary = isArabic ? featured.summaryAr || featured.summary : featured.summary;

  return (
    <div className="expo-page expo-polished-page" dir={isArabic ? "rtl" : "ltr"}>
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
          <a href="/documents">{t.documents}</a>
          <AccountLink className="subpage-space">
            {t.space}
          </AccountLink>
          <LanguageToggle className="subpage-language" />
        </nav>
      </header>

      <section className="expo-hero expo-hero-v2">
        <div>
          <p>{t.kicker}</p>
          <h1>{t.title}</h1>
          <span>{t.intro}</span>
          <div>
            <a href="#agenda">{t.agendaTitle} →</a>
            <a href="#preparer">{t.prepare}</a>
          </div>
        </div>

        <aside className="expo-focus-card">
          <span>{t.featured}</span>
          <strong>{featuredTitle}</strong>
          <p>{featuredSummary}</p>
          <dl>
            <div>
              <dt>{isArabic ? "المكان" : "Lieu"}</dt>
              <dd>{isArabic ? featured.locationAr || featured.location : featured.location}</dd>
            </div>
            <div>
              <dt>{t.deadline}</dt>
              <dd>{featured.standApplicationsCloseAt ?? (isArabic ? "سيعلن لاحقاً" : "À annoncer")}</dd>
            </div>
          </dl>
        </aside>
      </section>

      <main className="expo-content expo-content-v2">
        <section id="agenda">
          <div className="expo-heading expo-heading-v2">
            <div>
              <p>{t.agenda}</p>
              <h2>{t.agendaTitle}</h2>
            </div>
            <span>{t.agendaText}</span>
          </div>

          <div className="expo-filter-panel">
            <label>
              <span>⌕</span>
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.search} />
            </label>
            <div>
              <button className={status === "all" ? "active" : ""} type="button" onClick={() => setStatus("all")}>
                {t.all}
              </button>
              <button className={status === "open" ? "active" : ""} type="button" onClick={() => setStatus("open")}>
                {t.openOnly}
              </button>
              <button className={status === "planned" ? "active" : ""} type="button" onClick={() => setStatus("planned")}>
                {t.plannedOnly}
              </button>
            </div>
          </div>

          <div className="expo-grid expo-grid-v2">
            {filteredEvents.map((event, index) => {
              const localized = {
                title: isArabic ? event.titleAr || event.title : event.title,
                location: isArabic ? event.locationAr || event.location : event.location,
                region: isArabic ? event.regionAr || event.region : event.region,
                period: isArabic ? event.periodAr || event.period : event.period,
                category: isArabic ? event.categoryAr || event.category : event.category,
                summary: isArabic ? event.summaryAr || event.summary : event.summary,
                audience: isArabic ? event.audienceAr || event.audience : event.audience,
              };
              const statusLabel = event.status === "open" ? t.open : t.planned;
              const cardImage = event.imageUrl || fallbackEventImages[event.slug];
              return (
                <article className="expo-card expo-card-v2" key={event.slug}>
                  <figure
                    className="expo-card-image"
                    style={{
                      backgroundImage: cardImage
                        ? `linear-gradient(180deg, rgba(20,61,53,.08), rgba(20,61,53,.36)), url(${cardImage})`
                        : index % 3 === 0
                          ? "linear-gradient(135deg, #e8d3b0, #c76b36)"
                          : index % 3 === 1
                            ? "linear-gradient(135deg, #f4ead7, #d8b36a)"
                            : "linear-gradient(135deg, #3f756b, #143d35)",
                    }}
                    aria-label={localized.title}
                  />
                  <div className={`expo-poster expo-poster-v2 ${index === 0 ? "terracotta" : index === 1 ? "sand" : "teal"}`}>
                    <span>{localized.category}</span>
                    <i>{String(index + 1).padStart(2, "0")}</i>
                    <b>{statusLabel}</b>
                  </div>
                  <div>
                    <small>
                      {localized.period} · {localized.region}
                    </small>
                    <h3>{localized.title}</h3>
                    <p>{localized.summary}</p>
                    <dl className="expo-event-details">
                      <div>
                        <dt>{isArabic ? "المكان" : "Lieu"}</dt>
                        <dd>{localized.location}</dd>
                      </div>
                      <div>
                        <dt>{t.audience}</dt>
                        <dd>{localized.audience}</dd>
                      </div>
                    </dl>
                    <a href="#preparer">{event.status === "open" ? t.prepare : t.follow}</a>
                  </div>
                </article>
              );
            })}
          </div>

          {filteredEvents.length === 0 ? <p className="expo-empty-state">{t.noResult}</p> : null}
        </section>

        <section className="expo-benefits expo-benefits-v2" id="preparer">
          <div>
            <p>{t.preparation}</p>
            <h2>{t.preparationTitle}</h2>
            <span>{t.preparationText}</span>
          </div>
          <div className="benefit-grid benefit-grid-v2">
            {(isArabic ? arBenefits : agenda.benefits).map((benefit, index) => (
              <article key={benefit.title}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{benefit.title}</strong>
                <p>{benefit.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="expo-apply expo-apply-v2">
          <div>
            <p>{t.next}</p>
            <h2>{t.nextTitle}</h2>
            <span>{t.nextText}</span>
          </div>
          <div className="apply-actions">
            <a href="/mon-dossier">{t.folder}</a>
            <a href="/documents">{t.docs}</a>
          </div>
        </section>
      </main>

      <footer className="public-footer public-footer-dark">
        <a href="/" className="public-footer-brand">
          <span className="brand-mark" />
          <span><strong>Taâwoun</strong><small>{isArabic ? "تعاونيات المغرب" : "Coopératives du Maroc"}</small></span>
        </a>
        <p>{t.footerText}</p>
        <nav>
          <a href="/produits">{isArabic ? "المنتجات" : "Produits"}</a>
          <a href="/documents">{t.docs}</a>
          <a href="/creer">{t.create}</a>
        </nav>
      </footer>
    </div>
  );
}
