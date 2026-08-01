"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";

import { logout, readUser } from "@/features/auth/auth-session";
import { useLanguage } from "@/features/i18n/use-language";
import type { AuthUser } from "@/types/api";

type IconName = "file" | "track" | "fund" | "calendar" | "arrow" | "user" | "check" | "map" | "book" | "phone" | "shield" | "leaf";

function PortalIcon({ name, size = 21 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h5" /></>,
    track: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    fund: <><path d="M3 10h18M5 10v8M9 10v8M15 10v8M19 10v8M3 21h18M12 3l9 4H3z" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    arrow: <><path d="M5 12h14M14 7l5 5-5 5" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    map: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z" /><path d="M9 3v15M15 6v15" /></>,
    book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z" /><path d="M4 5.5v14" /></>,
    phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.8a2 2 0 0 1-.4 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />,
    shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
    leaf: <><path d="M11 20A7 7 0 0 1 4 13c0-5 4-9 16-9 0 12-4 16-9 16z" /><path d="M4 13c4 0 8 0 12-5" /></>,
  };

  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

const copy = {
  fr: {
    top: "Portail d’accompagnement des coopératives",
    help: "Centre d’aide",
    contact: "Nous contacter",
    nav: ["Accueil", "Services", "Créer ma coopérative", "Programmes", "Produits", "Expositions", "Documents utiles"],
    login: "Se connecter",
    register: "Créer un compte",
    space: "Mon espace",
    logout: "Déconnexion",
    lang: "العربية",
    kicker: "Un service pratique pour les coopératives",
    title: <>Créez, suivez et développez <em>votre coopérative.</em></>,
    intro: "Taâwoun simplifie les démarches : création du dossier, dépôt des documents, suivi des corrections, documents officiels et opportunités de promotion.",
    cta: "Commencer ma demande",
    secondary: "Découvrir les services",
    proof: [
      ["Compte sécurisé", "Chaque dossier reste lié à son responsable."],
      ["Documents guidés", "Les pièces peuvent être ajoutées maintenant ou plus tard."],
      ["Suivi administratif", "Statuts, remarques et corrections visibles."],
    ],
    quickTitle: "Un accompagnement clair, du dossier au développement",
    quickText: "Chaque service répond à un besoin concret : créer le dossier, compléter les pièces, suivre la décision et préparer la visibilité commerciale.",
    services: [
      ["file", "Déposer une demande", "Créer un dossier complet avec les informations de la coopérative.", "Demander"],
      ["track", "Suivre mon dossier", "Voir l’état, les documents reçus et les remarques de l’administration.", "Suivre"],
      ["book", "Consulter les documents", "Télécharger guides, modèles et documents utiles.", "Lire"],
      ["calendar", "Trouver des expositions", "Repérer les événements pour promouvoir vos produits.", "Explorer"],
    ],
    supportKicker: "Cadre d’accompagnement",
    supportTitle: "Un accompagnement ancré à Ouarzazate.",
    supportIntro: "La plateforme s’inspire des besoins locaux : organiser le dossier, orienter les coopératives et valoriser les activités agricoles et artisanales de la région.",
    supportMissionTitle: "Notre mission",
    supportMissionText: "Simplifier les procédures administratives et juridiques liées à la création et au suivi des coopératives. Taâwoun accompagne les artisans, agriculteurs et entrepreneurs pour lancer leurs projets en toute sécurité et à distance.",
    supportPartners: [
      ["ORMVAO", "Office Régional de Mise en Valeur Agricole de Ouarzazate", "Acteur public régional chargé du développement agricole, de l’irrigation, de l’aménagement agricole, des programmes d’appui et de l’accompagnement technique des agriculteurs et des coopératives."],
      ["OPA", "Organisation professionnelle agricole locale", "Les coopératives s’appuient aussi sur les structures professionnelles agricoles, comme la Chambre d’Agriculture, pour représenter les producteurs, défendre leurs intérêts et faciliter l’accès aux programmes de soutien."],
    ],
    programsTitle: "Des programmes utiles pour organiser, valoriser et développer l’activité",
    programs: [
      ["Création accompagnée", "Un parcours étape par étape pour éviter les erreurs fréquentes dans le dossier."],
      ["Gestion administrative", "Des outils pour suivre les documents, les statuts et les corrections demandées."],
      ["Promotion commerciale", "Une vitrine pour préparer les expositions et rendre les produits plus visibles."],
    ],
    expoTitle: "Valoriser les produits coopératifs",
    expoText: "Les expositions mettent en avant les produits du terroir, les savoir-faire féminins, les circuits de vente et les partenariats régionaux.",
    documentsTitle: "Des documents officiels faciles à préparer",
    documentsText: "Chaque document précise son rôle dans le dossier : dénomination, statut, pièces justificatives, registres et suivi administratif.",
    footer: "Taâwoun facilite la préparation des dossiers coopératifs, le suivi administratif et l’accès aux documents utiles, avec une orientation adaptée aux coopératives de Ouarzazate.",
    footerContactTitle: "Contact ORMVAO Ouarzazate",
    footerAddressLabel: "Adresse",
    footerAddress: "Office Régional de Mise en Valeur Agricole, Av. Mohammed V, Ouarzazate 45000",
    footerPhoneLabel: "Tél",
    footerPhoneOne: "+212 5 24 88 25 61",
    footerPhoneTwo: "05 24 88 26 02",
    footerSupport: "Accompagnement agricole, appui technique et orientation des coopératives dans la région de Ouarzazate.",
    footerLinksTitle: "Accès rapide",
    productsKicker: "Produits de la région",
    productsTitle: "Des données réelles sur les filières coopératives.",
    productsText: "Oasis, montagnes et savoir-faire locaux donnent à la région des produits forts : dattes, safran, miel, rose et produits du terroir.",
    productFeature: "Une identité régionale par ses produits",
    productFeatureTag: "Oasis · Rose · Safran",
    productFeatureText: "Les produits du terroir associent matières naturelles et identité locale : dattes des oasis, safran du Sud, miel coopératif, dérivés de rose, huiles et plantes aromatiques.",
    productsAction: "Voir les exemples de produits",
    exhibitionsAction: "Relier ces produits aux expositions",
    totalCoops: "coopératives",
    totalMembers: "adhérents",
    totalWomen: "femmes",
  },
  ar: {
    top: "بوابة مواكبة التعاونيات",
    help: "مركز المساعدة",
    contact: "اتصل بنا",
    nav: ["الرئيسية", "الخدمات", "إنشاء تعاونية", "البرامج", "المنتجات", "المعارض", "الوثائق المفيدة"],
    login: "تسجيل الدخول",
    register: "إنشاء حساب",
    space: "فضائي",
    logout: "تسجيل الخروج",
    lang: "Français",
    kicker: "خدمة عملية لمساعدة التعاونيات",
    title: <>أنشئ، تتبع وطور <em>تعاونيتك.</em></>,
    intro: "منصة تعاون تسهل المساطر: إنشاء الملف، رفع الوثائق، تتبع الملاحظات، استعمال الوثائق الرسمية، والاستفادة من فرص الترويج.",
    cta: "ابدأ طلبي",
    secondary: "اكتشف الخدمات",
    proof: [
      ["حساب آمن", "كل طلب مرتبط بصاحبه."],
      ["وثائق موجهة", "يمكن رفع الوثائق الآن أو إكمالها لاحقاً."],
      ["تتبع إداري", "الحالات والملاحظات والتصحيحات واضحة."],
    ],
    quickTitle: "مواكبة واضحة من إعداد الملف إلى تطوير النشاط",
    quickText: "كل خدمة مرتبطة بحاجة عملية: إنشاء الملف، استكمال الوثائق، تتبع القرار، وتحضير حضور تجاري أقوى.",
    services: [
      ["file", "إيداع طلب", "إنشاء ملف كامل بمعلومات التعاونية.", "ابدأ"],
      ["track", "تتبع ملفي", "معرفة الحالة والوثائق المستلمة وملاحظات الإدارة.", "تتبع"],
      ["book", "الوثائق المفيدة", "تحميل الأدلة والنماذج والوثائق المفيدة.", "قراءة"],
      ["calendar", "المعارض", "اكتشاف فرص لترويج منتجات التعاونية.", "استكشاف"],
    ],
    supportKicker: "إطار المواكبة",
    supportTitle: "مواكبة مرتبطة بواقع ورزازات.",
    supportIntro: "تنطلق المنصة من حاجيات التعاونيات محلياً: تنظيم الملف، توجيه التعاونيات، وتثمين الأنشطة الفلاحية والحرفية بالمنطقة.",
    supportMissionTitle: "مهمتنا",
    supportMissionText: "تبسيط الإجراءات الإدارية والقانونية لإنشاء وتتبع التعاونيات، ومرافقة الحرفيين والفلاحين والمقاولين في إعداد ملفاتهم عن بعد وبطريقة آمنة.",
    supportPartners: [
      ["ORMVAO", "المكتب الجهوي للاستثمار الفلاحي بورزازات", "فاعل عمومي جهوي يهتم بالتنمية الفلاحية، تدبير السقي، التهيئة الفلاحية، برامج الدعم، والمواكبة التقنية للفلاحين والتعاونيات."],
      ["OPA", "التنظيم المهني الفلاحي المحلي", "تستفيد التعاونيات كذلك من هياكل مهنية مثل غرفة الفلاحة، لتمثيل المنتجين والدفاع عن مصالحهم وتسهيل الولوج إلى برامج الدعم."],
    ],
    programsTitle: "برامج عملية لتنظيم النشاط وتثمين المنتجات",
    programs: [
      ["مواكبة الإنشاء", "مسار خطوة بخطوة لتجنب الأخطاء الشائعة في الملف."],
      ["التدبير الإداري", "أدوات لتتبع الوثائق والحالات والتصحيحات المطلوبة."],
      ["الترويج التجاري", "فضاء لتحضير المشاركة في المعارض وجعل المنتجات أكثر ظهوراً."],
    ],
    expoTitle: "تثمين منتجات التعاونيات",
    expoText: "المعارض تبرز منتجات المجال، والمعارف النسائية، ومسارات البيع، وفرص الشراكة داخل الجهة.",
    documentsTitle: "وثائق رسمية سهلة التحضير",
    documentsText: "كل وثيقة توضح دورها داخل الملف: التسمية، النظام الأساسي، الوثائق المرفقة، السجلات، والتتبع الإداري.",
    footer: "تسهّل تعاون إعداد ملفات التعاونيات وتتبعها الإداري والولوج إلى الوثائق المفيدة مع توجيه مناسب لتعاونيات ورزازات.",
    footerContactTitle: "التواصل مع ORMVAO ورزازات",
    footerAddressLabel: "العنوان",
    footerAddress: "المكتب الجهوي للاستثمار الفلاحي، شارع محمد الخامس، ورزازات 45000",
    footerPhoneLabel: "الهاتف",
    footerPhoneOne: "+212 5 24 88 25 61",
    footerPhoneTwo: "05 24 88 26 02",
    footerSupport: "مواكبة فلاحية، دعم تقني وتوجيه التعاونيات بجهة ورزازات.",
    footerLinksTitle: "روابط سريعة",
    productsKicker: "منتجات المنطقة",
    productsTitle: "معطيات حقيقية حول التعاونيات في الجهة.",
    productsText: "الواحات والجبال والقصبات تعطي للمنطقة منتجات قوية: التمر، الزعفران، العسل، الورد ومنتجات المجال.",
    productFeature: "منتجات تمثل هوية المنطقة",
    productFeatureTag: "واحات · ورد · زعفران",
    productFeatureText: "تجمع منتجات المجال بين جودة المواد الطبيعية وخصوصية الواحات والقصبات: تمر الواحات، زعفران الجنوب، عسل التعاونيات، ومشتقات الورد والزيوت والنباتات العطرية.",
    productsAction: "عرض أمثلة المنتجات",
    exhibitionsAction: "ربط المنتجات بفرص المعارض",
    totalCoops: "تعاونية",
    totalMembers: "منخرط",
    totalWomen: "امرأة",
  },
};

const regionalProductsFr = [
  {
    name: "Dattes",
    place: "160 coopératives · 2969 adhérents",
    text: "Un produit majeur des oasis, très présent dans les coopératives locales et les circuits de commercialisation.",
    className: "dates",
    women: "987 femmes",
  },
  {
    name: "Élevage divers",
    place: "166 coopératives · 1687 adhérents",
    text: "Une activité importante du secteur élevage, avec le plus grand nombre de coopératives dans le tableau.",
    className: "livestock",
    women: "499 femmes",
  },
  {
    name: "Apiculture",
    place: "135 coopératives · 1116 adhérents",
    text: "Une filière forte autour du miel et des produits de la ruche, valorisable dans les marchés.",
    className: "apiculture",
    women: "207 femmes",
  },
  {
    name: "Safran",
    place: "82 coopératives · 1817 adhérents",
    text: "Un produit à forte valeur ajoutée, important pour l’identité territoriale et les expositions.",
    className: "saffron",
    women: "639 femmes",
  },
];

const regionalProductsAr = [
  {
    name: "التمر",
    place: "160 تعاونية · 2969 منخرط",
    text: "منتج رئيسي في الواحات، وله حضور قوي في التعاونيات المحلية وفرص التسويق.",
    className: "dates",
    women: "987 امرأة",
  },
  {
    name: "تربية الماشية المتنوعة",
    place: "166 تعاونية · 1687 منخرط",
    text: "نشاط مهم داخل قطاع تربية الماشية ويمثل أكبر عدد من التعاونيات في الجدول.",
    className: "livestock",
    women: "499 امرأة",
  },
  {
    name: "تربية النحل",
    place: "135 تعاونية · 1116 منخرط",
    text: "قطاع قوي مرتبط بالعسل ومنتجات النحل، ويمكن تثمينه في الأسواق والمعارض.",
    className: "apiculture",
    women: "207 امرأة",
  },
  {
    name: "الزعفران",
    place: "82 تعاونية · 1817 منخرط",
    text: "منتج ذو قيمة عالية يمثل هوية قوية للمنطقة في الأسواق والمعارض.",
    className: "saffron",
    women: "639 امرأة",
  },
];

export function CooperativePortal() {
  const { isArabic, toggleLanguage } = useLanguage();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("accueil");
  const t = isArabic ? copy.ar : copy.fr;
  const accountHref = user?.role === "admin" ? "/dashboard" : "/mon-dossier";
  const createHref = user ? "/creer" : "/login?next=/creer";
  const regionalProducts = isArabic ? regionalProductsAr : regionalProductsFr;
  const navHrefs = ["#accueil", "#services", "/creer", "#programmes", "/produits", "/expositions", "/documents"];
  const navKeys = ["accueil", "services", "creer", "programmes", "produits", "expositions", "documents"];

  useEffect(() => setUser(readUser()), []);
  useEffect(() => {
    const sections = [
      ["accueil", "accueil"],
      ["services", "services"],
      ["accompagnement", "services"],
      ["programmes", "programmes"],
      ["produits-region", "produits"],
      ["expositions-home", "expositions"],
    ] as const;

    let frame = 0;
    const updateActiveNav = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const activationLine = window.scrollY + 170;
        let current = "accueil";
        for (const [id, key] of sections) {
          const section = document.getElementById(id);
          if (section && section.offsetTop <= activationLine) current = key;
        }
        setActiveNav(current);
      });
    };

    updateActiveNav();
    window.addEventListener("scroll", updateActiveNav, { passive: true });
    window.addEventListener("resize", updateActiveNav);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateActiveNav);
      window.removeEventListener("resize", updateActiveNav);
    };
  }, []);

  return (
    <div className="new-portal" dir={isArabic ? "rtl" : "ltr"}>
      <div className="new-topline">
        <span>{t.top}</span>
        <div>
          <a href="/documents">{t.help}</a>
          <a href="#contact"><PortalIcon name="phone" size={13} /> {t.contact}</a>
          <button type="button" onClick={toggleLanguage}>{t.lang}</button>
        </div>
      </div>

      <header className="new-header">
        <a className="new-brand" href="/">
          <span className="new-logo"><i /><i /><i /></span>
          <span><strong>Taâwoun</strong><small>{isArabic ? "تعاونيات المغرب" : "Coopératives du Maroc"}</small></span>
        </a>
        <nav aria-label="Navigation principale">
          {t.nav.map((item, index) => <a className={activeNav === navKeys[index] ? "active" : undefined} aria-current={activeNav === navKeys[index] ? "page" : undefined} key={item} href={navHrefs[index]} onClick={() => setActiveNav(navKeys[index])}>{item}</a>)}
        </nav>
        <button
          className="new-menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="public-mobile-menu"
          aria-label={isArabic ? "فتح قائمة التنقل" : "Ouvrir le menu"}
          onClick={() => setMenuOpen(current => !current)}
        >
          <span />
          <span />
          <span />
        </button>
        <div className="new-actions">
          {user ? (
            <>
              <Link className="new-login" href={accountHref}><PortalIcon name="user" size={17} /> {t.space}</Link>
              <button className="new-dark-button" type="button" onClick={logout}>{t.logout}</button>
            </>
          ) : (
            <>
              <Link className="new-login" href="/login?next=/mon-dossier"><PortalIcon name="user" size={17} /> {t.login}</Link>
              <Link className="new-dark-button" href="/register?next=/creer">{t.register}</Link>
            </>
          )}
        </div>
        {menuOpen && <div className="new-mobile-menu" id="public-mobile-menu">
          <nav aria-label={isArabic ? "التنقل عبر الهاتف" : "Navigation mobile"}>
            {t.nav.map((item, index) => <a className={activeNav === navKeys[index] ? "active" : undefined} aria-current={activeNav === navKeys[index] ? "page" : undefined} key={item} href={navHrefs[index]} onClick={() => { setActiveNav(navKeys[index]); setMenuOpen(false); }}>{item}</a>)}
          </nav>
        </div>}
      </header>

      <main>
        <section className="new-hero" id="accueil">
          <div className="new-hero-copy">
            <p className="new-kicker"><span /> {t.kicker}</p>
            <h1>{t.title}</h1>
            <p className="new-intro">{t.intro}</p>
            <div className="new-hero-actions">
              <a className="new-main-button" href={createHref}>{t.cta} <PortalIcon name="arrow" size={18} /></a>
              <a className="new-link-button" href="#services">{t.secondary}</a>
            </div>
            <div className="new-proof-grid">
              {t.proof.map(([title, text]) => <article key={title}><PortalIcon name="check" size={17} /><strong>{title}</strong><span>{text}</span></article>)}
            </div>
          </div>

          <div className="new-hero-media" aria-label={isArabic ? "صورة توضيحية للتعاونيات" : "Illustration visuelle de coopératives"}>
            <div className="new-photo-card photo-main">
              <span>{isArabic ? "منتجات محلية" : "Produits locaux"}</span>
              <strong>{isArabic ? "تعاونيات قريبة من المواطنين" : "Des coopératives proches du terrain"}</strong>
            </div>
            <div className="new-photo-card photo-small-one"><PortalIcon name="leaf" /><span>{isArabic ? "الفلاحة والتثمين" : "Agriculture & valorisation"}</span></div>
            <div className="new-photo-card photo-small-two"><PortalIcon name="shield" /><span>{isArabic ? "ملف منظم" : "Dossier sécurisé"}</span></div>
            <div className="new-status-card">
              <div><strong>68%</strong><span>{isArabic ? "تقدم الملف" : "Avancement du dossier"}</span></div>
              <i><b /></i>
              <small>{isArabic ? "الوثائق قابلة للإكمال لاحقاً" : "Documents complétables plus tard"}</small>
            </div>
          </div>
        </section>

        <section className="new-section new-services" id="services">
          <div className="new-section-head">
            <div>
              <p>{isArabic ? "الخدمات" : "SERVICES"}</p>
              <h2>{t.quickTitle}</h2>
            </div>
            <span>{t.quickText}</span>
          </div>
          <div className="new-service-grid">
            {t.services.map(([icon, title, text, action], index) => {
              const href = [createHref, user ? "/mon-dossier" : "/login?next=/mon-dossier", "/documents", "/expositions"][index];
              return <a className="new-service-card" href={href} key={title}>
                <span><PortalIcon name={icon as IconName} /></span>
                <strong>{title}</strong>
                <p>{text}</p>
                <b>{action} <PortalIcon name="arrow" size={15} /></b>
              </a>;
            })}
          </div>
        </section>

        <section className="new-section support-section" id="accompagnement">
          <div className="support-mission">
            <p className="new-kicker"><span /> {t.supportKicker}</p>
            <h2>{t.supportMissionTitle}</h2>
            <p>{t.supportMissionText}</p>
            <div className="support-mission-points">
              <span>{isArabic ? "تبسيط المساطر" : "Procédures simplifiées"}</span>
              <span>{isArabic ? "توجيه تقني" : "Orientation technique"}</span>
              <span>{isArabic ? "مواكبة عن بعد" : "Accompagnement à distance"}</span>
            </div>
          </div>
          <div className="support-content">
            <div className="support-heading">
              <p>{t.supportKicker}</p>
              <h2>{t.supportTitle}</h2>
              <span>{t.supportIntro}</span>
            </div>
            <div className="support-partner-grid">
              {t.supportPartners.map(([code, title, text]) => (
                <article className="support-partner-card" key={code}>
                  {code === "ORMVAO" ? (
                    <img src="/images/partners/ormva-ouarzazate.png" alt={title} />
                  ) : code === "OPA" ? (
                    <img src="/images/partners/opa.png" alt={title} />
                  ) : (
                    <span>{code}</span>
                  )}
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="new-section new-programs" id="programmes">
          <div className="new-program-image">
            <span>{isArabic ? "مواكبة ميدانية" : "Accompagnement"}</span>
            <strong>{isArabic ? "من الملف إلى تطوير النشاط" : "Du dossier au développement"}</strong>
          </div>
          <div>
            <p className="new-kicker"><span /> {isArabic ? "البرامج" : "PROGRAMMES"}</p>
            <h2>{t.programsTitle}</h2>
            <div className="new-program-list">
              {t.programs.map(([title, text], index) => <article key={title}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div><strong>{title}</strong><p>{text}</p></div>
              </article>)}
            </div>
          </div>
        </section>

        <section className="new-section regional-products" id="produits-region">
          <div className="new-section-head">
            <div>
              <p>{t.productsKicker}</p>
              <h2>{t.productsTitle}</h2>
            </div>
            <span>{t.productsText}</span>
          </div>
          <div className="regional-total-strip">
            <span><strong>960</strong>{t.totalCoops}</span>
            <span><strong>19 458</strong>{t.totalMembers}</span>
            <span><strong>3 656</strong>{t.totalWomen}</span>
          </div>
          <div className="regional-showcase">
            <article className="regional-feature">
              <div className="regional-feature-visual">
                <span>{t.productFeatureTag}</span>
                <strong>{t.productFeature}</strong>
              </div>
              <div className="regional-feature-copy">
                <p>{t.productFeatureText}</p>
                <div className="regional-feature-actions">
                  <a href="/produits">{t.productsAction} <PortalIcon name="arrow" size={16} /></a>
                  <a href="/expositions">{t.exhibitionsAction} <PortalIcon name="arrow" size={16} /></a>
                </div>
              </div>
            </article>

            <div className="regional-product-list">
              {regionalProducts.map((product, index) => (
                <article className={`regional-product-row ${product.className}`} key={product.name}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <small>{product.place}</small>
                    <h3>{product.name}</h3>
                    <p>{product.text}</p>
                  </div>
                  <b>{product.women}</b>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="new-section new-split" id="expositions-home">
          <article>
            <div className="new-split-image expo" />
            <div>
              <p>{isArabic ? "المعارض" : "EXPOSITIONS"}</p>
              <h2>{t.expoTitle}</h2>
              <span>{t.expoText}</span>
              <a href="/expositions">{isArabic ? "فتح صفحة المعارض" : "Voir les expositions"} <PortalIcon name="arrow" size={16} /></a>
            </div>
          </article>
          <article>
            <div className="new-split-image docs" />
            <div>
              <p>{isArabic ? "الوثائق" : "DOCUMENTS"}</p>
              <h2>{t.documentsTitle}</h2>
              <span>{t.documentsText}</span>
              <a href="/documents">{isArabic ? "فتح الوثائق" : "Voir les documents"} <PortalIcon name="arrow" size={16} /></a>
            </div>
          </article>
        </section>
      </main>

      <footer className="new-footer" id="contact">
        <div className="new-footer-main">
          <a className="new-brand" href="/">
            <span className="new-logo"><i /><i /><i /></span>
            <span><strong>Taâwoun</strong><small>{isArabic ? "تعاونيات المغرب" : "Coopératives du Maroc"}</small></span>
          </a>
          <p>{t.footer}</p>
          <p className="new-footer-support">{t.footerSupport}</p>
        </div>

        <div className="new-footer-contact">
          <span>{t.footerContactTitle}</span>
          <p><strong>{t.footerAddressLabel}</strong>{t.footerAddress}</p>
          <p>
            <strong>{t.footerPhoneLabel}</strong>
            <span className="new-footer-phone">
              <a href="tel:+212524882561">{t.footerPhoneOne}</a>
              {" / "}
              <a href="tel:+212524882602">{t.footerPhoneTwo}</a>
            </span>
          </p>
        </div>

        <nav className="new-footer-links" aria-label={t.footerLinksTitle}>
          <span>{t.footerLinksTitle}</span>
          <a href="/documents">{isArabic ? "الوثائق المفيدة" : "Documents utiles"}</a>
          <a href="/expositions">{isArabic ? "المعارض" : "Expositions"}</a>
          <a href={createHref}>{isArabic ? "إنشاء طلب" : "Créer une demande"}</a>
        </nav>
      </footer>
    </div>
  );
}
