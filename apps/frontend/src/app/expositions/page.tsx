import { api } from "@/lib/api/client";
import type { ApiResponse, ExhibitionAgenda } from "@/types/api";

const fallbackAgenda: ExhibitionAgenda = {
  featured: {
    id: 1,
    slug: "marche-produits-terroir-ouarzazate-2026",
    title: "Marché des produits du terroir",
    location: "Ouarzazate",
    region: "Drâa-Tafilalet",
    period: "Automne 2026",
    category: "Agriculture & terroir",
    summary: "Une vitrine régionale pour le miel, les dattes, le safran, les huiles et les produits transformés.",
    audience: "Acheteurs, hôtels, restaurants, distributeurs et visiteurs grand public.",
    status: "open",
    standApplicationsCloseAt: "2026-09-15",
    featured: true,
  },
  items: [
    {
      id: 1,
      slug: "marche-produits-terroir-ouarzazate-2026",
      title: "Marché des produits du terroir",
      location: "Ouarzazate",
      region: "Drâa-Tafilalet",
      period: "Automne 2026",
      category: "Agriculture & terroir",
      summary: "Une vitrine régionale pour le miel, les dattes, le safran, les huiles et les produits transformés.",
      audience: "Acheteurs, hôtels, restaurants, distributeurs et visiteurs grand public.",
      status: "open",
      standApplicationsCloseAt: "2026-09-15",
      featured: true,
    },
    {
      id: 2,
      slug: "rencontre-artisanes-marrakech-2026",
      title: "Rencontre des artisanes",
      location: "Marrakech",
      region: "Marrakech-Safi",
      period: "Programmation à venir",
      category: "Artisanat",
      summary: "Un événement dédié au textile, à la décoration, à la vannerie et aux savoir-faire féminins.",
      audience: "Boutiques, concept stores, designers, touristes et partenaires institutionnels.",
      status: "planned",
      standApplicationsCloseAt: null,
      featured: false,
    },
    {
      id: 3,
      slug: "forum-cooperatif-regional-agadir-2026",
      title: "Forum coopératif régional",
      location: "Agadir",
      region: "Souss-Massa",
      period: "Programmation à venir",
      category: "Multi-secteurs",
      summary: "Stands, rencontres B2B, ateliers de gestion et opportunités commerciales pour les coopératives.",
      audience: "Coopératives, acheteurs professionnels, institutions, financeurs et médias locaux.",
      status: "planned",
      standApplicationsCloseAt: null,
      featured: false,
    },
  ],
  benefits: [
    { title: "Vendre directement", description: "Présentez vos produits à de nouveaux clients." },
    { title: "Trouver des partenaires", description: "Rencontrez acheteurs, distributeurs et institutions." },
    { title: "Raconter votre histoire", description: "Valorisez votre territoire, vos membres et votre impact." },
    { title: "Développer votre réseau", description: "Échangez avec d’autres coopératives marocaines." },
  ],
};

async function getAgenda(): Promise<ExhibitionAgenda> {
  try {
    const response = await api.get<ApiResponse<ExhibitionAgenda>>("/exhibitions");
    return response.data;
  } catch {
    return fallbackAgenda;
  }
}

export default async function ExhibitionsPage() {
  const agenda = await getAgenda();

  return <div className="expo-page">
    <header className="subpage-header">
      <a href="/" className="subpage-brand"><span>ت</span><strong>Taâwoun</strong></a>
      <nav>
        <a href="/">Accueil</a>
        <a href="/creer">Créer ma coopérative</a>
        <a href="/ressources">Ressources</a>
        <a className="subpage-space" href="/dashboard">Mon espace</a>
      </nav>
    </header>

    <section className="expo-hero">
      <div>
        <p>EXPOSITIONS & MARCHÉS</p>
        <h1>Montrez votre savoir-faire.<br/>Rencontrez votre marché.</h1>
        <span>Un espace pour promouvoir les coopératives, leurs produits et les événements qui créent de vraies opportunités commerciales.</span>
        <div>
          <a href="#agenda">Découvrir les événements →</a>
          <a href="#participer">Demander un stand</a>
        </div>
      </div>
      <aside>
        <span>APPEL AUX COOPÉRATIVES</span>
        <strong>Vous organisez une exposition ?</strong>
        <p>Publiez votre événement et touchez des coopératives de toutes les régions.</p>
        <a href="#proposer">Proposer une exposition →</a>
      </aside>
    </section>

    <main className="expo-content">
      <section id="agenda">
        <div className="expo-heading">
          <div>
            <p>AGENDA</p>
            <h2>Prochaines vitrines coopératives</h2>
          </div>
          <span>Données prêtes pour l’administration : chaque événement peut venir du backend.</span>
        </div>
        <div className="expo-grid">
          {agenda.items.map((event, index) => (
            <article className="expo-card" key={event.slug}>
              <div className={`expo-poster ${index === 0 ? "terracotta" : index === 1 ? "sand" : "teal"}`}>
                <span>{event.category}</span>
                <i>{String(index + 1).padStart(2, "0")}</i>
                <b>TAWOUN<br/>EXPO</b>
              </div>
              <div>
                <small>{event.period} · {event.region}</small>
                <h3>{event.title}</h3>
                <p>{event.summary}</p>
                <div className="expo-location"><span>⌖</span>{event.location}</div>
                <a href="#participer">{event.status === "open" ? "Candidater à un stand →" : "Suivre la programmation →"}</a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="expo-benefits" id="participer">
        <div>
          <p>POURQUOI EXPOSER ?</p>
          <h2>Plus qu’un stand,<br/>un accélérateur.</h2>
          <span>Donnez de la visibilité à vos produits et transformez les rencontres en partenariats.</span>
        </div>
        <div className="benefit-grid">
          {agenda.benefits.map((benefit, index) => (
            <article key={benefit.title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{benefit.title}</strong>
              <p>{benefit.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="expo-apply" id="proposer">
        <div>
          <p>PARTICIPER</p>
          <h2>Votre coopérative mérite d’être vue.</h2>
          <span>Préparez votre profil, vos produits phares et vos besoins pour candidater à un stand.</span>
        </div>
        <div className="apply-actions">
          <a href="/dashboard">Candidater avec mon espace →</a>
          <button>Proposer un événement</button>
        </div>
      </section>
    </main>
  </div>;
}
