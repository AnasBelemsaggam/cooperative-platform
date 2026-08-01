"use client";

import { LanguageToggle } from "@/features/i18n/language-toggle";
import { useLanguage } from "@/features/i18n/use-language";

type ProductRow = {
  activity: string;
  activityAr: string;
  cooperatives: number;
  members: number;
  women: number;
};

type ProductSector = {
  sector: string;
  sectorAr: string;
  accent: string;
  rows: ProductRow[];
};

const sectors: ProductSector[] = [
  {
    sector: "Arboriculture",
    sectorAr: "الأشجار المثمرة",
    accent: "orchard",
    rows: [
      { activity: "Pommier", activityAr: "التفاح", cooperatives: 55, members: 1489, women: 88 },
      { activity: "Amandier", activityAr: "اللوز", cooperatives: 38, members: 586, women: 76 },
      { activity: "Figuier", activityAr: "التين", cooperatives: 15, members: 58, women: 37 },
      { activity: "Olivier", activityAr: "الزيتون", cooperatives: 20, members: 372, women: 17 },
      { activity: "Divers", activityAr: "متنوع", cooperatives: 10, members: 160, women: 70 },
    ],
  },
  {
    sector: "Élevage",
    sectorAr: "تربية الماشية",
    accent: "livestock",
    rows: [
      { activity: "Apiculture", activityAr: "تربية النحل", cooperatives: 135, members: 1116, women: 207 },
      { activity: "Avicole", activityAr: "الدواجن", cooperatives: 13, members: 157, women: 43 },
      { activity: "Caprin, D’man et camelin", activityAr: "الماعز والدمن والإبل", cooperatives: 43, members: 952, women: 229 },
      { activity: "Laitière", activityAr: "الحليب ومشتقاته", cooperatives: 24, members: 1211, women: 24 },
      { activity: "Lapin", activityAr: "الأرانب", cooperatives: 1, members: 5, women: 0 },
      { activity: "Élevage divers", activityAr: "تربية متنوعة", cooperatives: 166, members: 1687, women: 499 },
    ],
  },
  {
    sector: "Produits de terroir",
    sectorAr: "المنتجات المجالية",
    accent: "terroir",
    rows: [
      { activity: "Couscous", activityAr: "الكسكس", cooperatives: 4, members: 125, women: 124 },
      { activity: "Rose à parfum", activityAr: "الورد العطري", cooperatives: 80, members: 715, women: 120 },
      { activity: "Boulangerie et pâtisserie", activityAr: "المخبزة والحلويات", cooperatives: 2, members: 37, women: 37 },
      { activity: "Caroubier", activityAr: "الخروب", cooperatives: 2, members: 10, women: 3 },
      { activity: "Commercialisation des champignons", activityAr: "تسويق الفطر", cooperatives: 1, members: 5, women: 5 },
      { activity: "Henné et henné bio", activityAr: "الحناء والحناء البيولوجية", cooperatives: 17, members: 339, women: 27 },
      { activity: "PAM", activityAr: "النباتات العطرية والطبية", cooperatives: 16, members: 106, women: 62 },
      { activity: "Produit de terroir", activityAr: "منتجات مجالية", cooperatives: 21, members: 965, women: 291 },
      { activity: "Fruits secs", activityAr: "الفواكه الجافة", cooperatives: 5, members: 75, women: 0 },
      { activity: "Huile d’olive", activityAr: "زيت الزيتون", cooperatives: 3, members: 2579, women: 1 },
      { activity: "Épices", activityAr: "التوابل", cooperatives: 1, members: 10, women: 10 },
      { activity: "Safran", activityAr: "الزعفران", cooperatives: 82, members: 1817, women: 639 },
      { activity: "Dattes", activityAr: "التمر", cooperatives: 160, members: 2969, women: 987 },
    ],
  },
  {
    sector: "Service",
    sectorAr: "الخدمات",
    accent: "service",
    rows: [
      { activity: "Service", activityAr: "الخدمات", cooperatives: 22, members: 1260, women: 19 },
    ],
  },
  {
    sector: "Autres",
    sectorAr: "أخرى",
    accent: "other",
    rows: [
      { activity: "Pêche en eaux douces", activityAr: "الصيد في المياه العذبة", cooperatives: 1, members: 5, women: 0 },
      { activity: "Céréaliculture et légumineuses", activityAr: "الحبوب والقطاني", cooperatives: 2, members: 40, women: 4 },
      { activity: "Fruit et légume", activityAr: "الفواكه والخضر", cooperatives: 7, members: 360, women: 10 },
      { activity: "Matériel", activityAr: "المعدات", cooperatives: 5, members: 132, women: 0 },
      { activity: "CUMA", activityAr: "استعمال مشترك للمعدات", cooperatives: 1, members: 11, women: 0 },
      { activity: "Agriculture bio", activityAr: "الفلاحة البيولوجية", cooperatives: 2, members: 21, women: 14 },
      { activity: "Multiples", activityAr: "أنشطة متعددة", cooperatives: 4, members: 74, women: 6 },
      { activity: "Denrées alimentaires", activityAr: "مواد غذائية", cooperatives: 2, members: 10, women: 7 },
    ],
  },
];

function formatNumber(value: number) {
  return new Intl.NumberFormat("fr-FR").format(value);
}

function sectorTotal(rows: ProductRow[]) {
  return rows.reduce((total, row) => ({
    cooperatives: total.cooperatives + row.cooperatives,
    members: total.members + row.members,
    women: total.women + row.women,
  }), { cooperatives: 0, members: 0, women: 0 });
}

function productImageClass(activity: string) {
  if (activity === "Dattes") return "dates";
  if (activity === "Safran") return "saffron";
  if (activity === "Apiculture") return "apiculture";
  if (activity === "Élevage divers") return "livestock";
  return "default";
}

export function RegionalProductsPage() {
  const { isArabic } = useLanguage();
  const allRows = sectors.flatMap(sector => sector.rows);
  const total = sectorTotal(allRows);
  const strongest = [...allRows].sort((a, b) => b.cooperatives - a.cooperatives).slice(0, 4);

  return <div className="products-page" dir={isArabic ? "rtl" : "ltr"}>
    <header className="subpage-header products-header">
      <a href="/" className="subpage-brand"><span className="brand-mark"><i/><i/><i/></span><strong>Taâwoun</strong></a>
      <nav>
        <a href="/">{isArabic ? "الرئيسية" : "Accueil"}</a>
        <a href="/creer">{isArabic ? "إنشاء تعاونية" : "Créer ma coopérative"}</a>
        <a href="/expositions">{isArabic ? "المعارض" : "Expositions"}</a>
        <a href="/documents">{isArabic ? "الوثائق المفيدة" : "Documents utiles"}</a>
        <LanguageToggle className="subpage-language"/>
      </nav>
    </header>

    <section className="products-hero">
      <div>
        <p>{isArabic ? "الفلاحة والمنتجات المجالية" : "FILIÈRES & PRODUITS RÉGIONAUX"}</p>
        <h1>{isArabic ? "كل ما تنتجه التعاونيات في الجهة، في صفحة واحدة." : "Tout ce que les coopératives produisent dans la région."}</h1>
        <span>{isArabic ? "تجمع الجهة بين سلاسل فلاحية ومنتجات مجالية قوية: الواحات، الأشجار المثمرة، تربية الماشية، العسل، الزعفران، الورد والمنتجات المحلية." : "La région réunit des filières agricoles et des produits du terroir forts : oasis, arboriculture, élevage, miel, safran, rose et spécialités locales."}</span>
      </div>
      <aside>
        <strong>{formatNumber(total.cooperatives)}</strong><span>{isArabic ? "تعاونية" : "coopératives"}</span>
        <strong>{formatNumber(total.members)}</strong><span>{isArabic ? "منخرط" : "adhérents"}</span>
        <strong>{formatNumber(total.women)}</strong><span>{isArabic ? "امرأة" : "femmes"}</span>
      </aside>
    </section>

    <main className="products-content">
      <section className="product-spotlight" dir={isArabic ? "rtl" : "ltr"}>
        <div>
          <p>{isArabic ? "أقوى الأنشطة حسب عدد التعاونيات" : "ACTIVITÉS LES PLUS REPRÉSENTÉES"}</p>
          <h2>{isArabic ? "التمر، تربية متنوعة، تربية النحل والزعفران في المقدمة." : "Dattes, élevage divers, apiculture et safran en tête."}</h2>
        </div>
        <div className="spotlight-grid">
          {strongest.map((row, index) => <article className={productImageClass(row.activity)} key={row.activity}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <strong>{isArabic ? row.activityAr : row.activity}</strong>
            <small>{formatNumber(row.cooperatives)} {isArabic ? "تعاونية" : "coopératives"}</small>
          </article>)}
        </div>
      </section>

      <section className="products-table-section">
        {sectors.map(sector => {
          const totalSector = sectorTotal(sector.rows);
          return <article className={`sector-block ${sector.accent}`} key={sector.sector}>
            <div className="sector-head">
              <div>
                <p>{isArabic ? "السلسلة" : "FILIÈRE"}</p>
                <h2>{isArabic ? sector.sectorAr : sector.sector}</h2>
              </div>
              <div className="sector-stats">
                <span><strong>{formatNumber(totalSector.cooperatives)}</strong>{isArabic ? "تعاونيات" : "coopératives"}</span>
                <span><strong>{formatNumber(totalSector.members)}</strong>{isArabic ? "منخرط" : "adhérents"}</span>
                <span><strong>{formatNumber(totalSector.women)}</strong>{isArabic ? "نساء" : "femmes"}</span>
              </div>
            </div>
            <div className="products-table">
              <div className="products-table-row table-head">
                <span>{isArabic ? "النشاط" : "Activité / filière"}</span>
                <span>{isArabic ? "التعاونيات" : "Coopératives"}</span>
                <span>{isArabic ? "المنخرطون" : "Adhérents"}</span>
                <span>{isArabic ? "النساء" : "Femmes"}</span>
              </div>
              {sector.rows.map(row => <div className="products-table-row" key={row.activity}>
                <span>{isArabic ? row.activityAr : row.activity}</span>
                <strong>{formatNumber(row.cooperatives)}</strong>
                <strong>{formatNumber(row.members)}</strong>
                <strong>{formatNumber(row.women)}</strong>
              </div>)}
            </div>
          </article>;
        })}
      </section>
    </main>
  </div>;
}
