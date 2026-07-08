import type { ReactNode } from "react";
import { creationSteps } from "@/features/portal/resource-data";

type IconName = "search" | "file" | "track" | "fund" | "calendar" | "arrow" | "user" | "check" | "map" | "book" | "menu" | "phone";

function PortalIcon({ name, size = 21 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6"/><path d="M8 13h8M8 17h5"/></>,
    track: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2M7 3.8 4.5 6"/></>,
    fund: <><path d="M3 10h18M5 10v8M9 10v8M15 10v8M19 10v8M3 21h18M12 3l9 4H3z"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01"/></>,
    arrow: <><path d="M5 12h14M14 7l5 5-5 5"/></>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    map: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/></>,
    book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 5.5v14"/></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16"/></>,
    phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.8a2 2 0 0 1-.4 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

const actions: Array<{ icon: IconName; title: string; text: string; color: string; href: string }> = [
  { icon: "file", title: "Créer ma coopérative", text: "Le parcours officiel, étape par étape", color: "coral", href: "/creer" },
  { icon: "track", title: "Suivre mon dossier", text: "Consultez l’avancement en temps réel", color: "teal", href: "/dashboard" },
  { icon: "fund", title: "Trouver un financement", text: "Aides et programmes adaptés", color: "gold", href: "#programmes" },
  { icon: "calendar", title: "Prendre rendez-vous", text: "Avec un conseiller de votre région", color: "blue", href: "#ressources" },
];

export function CooperativePortal() {
  return <div className="portal-shell">
    <div className="portal-notice">
      <span>Portail national des coopératives</span>
      <div>
        <a href="#">Centre d’aide</a>
        <a href="#"><PortalIcon name="phone" size={13}/> Nous contacter</a>
        <button>العربية</button>
      </div>
    </div>

    <header className="portal-header">
      <a className="portal-brand" href="#"><span className="portal-logo"><i/><i/><i/></span><span><strong>Taâwoun</strong><small>Coopératives du Maroc</small></span></a>
      <nav className="portal-nav" aria-label="Navigation principale"><a className="active" href="#">Accueil</a><a href="#services">Services</a><a href="#parcours">Créer ma coopérative</a><a href="#programmes">Programmes</a><a href="/expositions">Expositions</a><a href="#ressources">Ressources</a></nav>
      <div className="portal-header-actions"><a className="portal-login" href="/dashboard"><PortalIcon name="user" size={18}/> Mon espace</a><button className="portal-menu" aria-label="Ouvrir le menu"><PortalIcon name="menu"/></button></div>
    </header>

    <main>
      <section className="portal-hero">
        <div className="hero-pattern" aria-hidden="true"><i/><i/><i/></div>
        <div className="portal-hero-copy">
          <p className="portal-kicker"><span/> L’ENTREPRENEURIAT COLLECTIF, SIMPLEMENT</p>
          <h1>Votre coopérative.<br/><em>Votre avenir.</em></h1>
          <p className="portal-intro">Créez, gérez et développez votre coopérative depuis un seul espace. Des démarches claires, un accompagnement humain, des résultats concrets.</p>
          <div className="portal-hero-buttons">
            <a className="portal-main-button" href="/creer">Commencer mon projet <PortalIcon name="arrow" size={18}/></a>
            <a className="portal-text-button" href="#services"><span>▶</span> Découvrir la plateforme</a>
          </div>
          <div className="portal-trust"><span className="portal-avatars"><i>FA</i><i>YM</i><i>NS</i></span><span><strong>Un conseiller proche de vous</strong><small>Accompagnement dans les 12 régions</small></span></div>
        </div>

        <div className="portal-hero-visual" aria-label="Aperçu du parcours coopératif">
          <div className="visual-orbit orbit-one"/><div className="visual-orbit orbit-two"/>
          <div className="visual-card visual-main">
            <div className="visual-card-head"><span className="mini-logo">ت</span><span><strong>Mon projet coopératif</strong><small>Dernière mise à jour aujourd’hui</small></span><b>68%</b></div>
            <div className="visual-progress"><i/></div>
            <div className="visual-check done"><span><PortalIcon name="check" size={15}/></span><div><strong>Réservation du nom</strong><small>Validée le 03 juillet</small></div></div>
            <div className="visual-check active"><span>2</span><div><strong>Constitution du dossier</strong><small>3 documents sur 5 ajoutés</small></div><button>Continuer</button></div>
            <div className="visual-check"><span>3</span><div><strong>Dépôt & immatriculation</strong><small>Prochaine étape</small></div></div>
          </div>
          <div className="float-card float-support"><span><PortalIcon name="user" size={17}/></span><div><small>Votre conseillère</small><strong>Salma vous accompagne</strong></div><i>En ligne</i></div>
          <div className="float-card float-time"><strong>− 40%</strong><span>de temps sur<br/>vos démarches</span></div>
        </div>
      </section>

      <section className="quick-section" id="services">
        <div className="section-heading"><div><p>ACCÈS RAPIDE</p><h2>Que souhaitez-vous faire ?</h2></div><span>Accédez directement au bon service,<br/>sans chercher dans des menus complexes.</span></div>
        <div className="quick-grid">{actions.map(action => <a className="quick-card" href={action.href} key={action.title}><span className={`quick-icon ${action.color}`}><PortalIcon name={action.icon}/></span><div><strong>{action.title}</strong><p>{action.text}</p></div><span className="quick-arrow"><PortalIcon name="arrow" size={17}/></span></a>)}</div>
      </section>

      <section className="journey-section" id="parcours">
        <div className="journey-copy"><p className="section-tag">LES 6 ÉTAPES OFFICIELLES</p><h2>De la dénomination à l’immatriculation.</h2><p>Le parcours reprend la procédure prévue par la loi n° 112.12. Chaque étape indique les pièces à fournir et les délais utiles.</p><a href="/creer">Ouvrir le guide interactif <PortalIcon name="arrow" size={17}/></a></div>
        <div className="journey-steps">{creationSteps.map((step, index) => <article key={step.number} className={index === 0 ? "current" : ""}><span>{index === 0 ? <PortalIcon name="check" size={16}/> : step.number}</span><div><strong>{step.title}</strong><p>{step.summary}</p></div>{index === 0 && <b>COMMENCER ICI</b>}</article>)}</div>
      </section>

      <section className="program-section" id="programmes">
        <div className="section-heading light"><div><p>OPPORTUNITÉS</p><h2>Des programmes qui font avancer<br/>votre coopérative.</h2></div><a href="#">Voir tous les programmes <PortalIcon name="arrow" size={17}/></a></div>
        <div className="program-grid">
          <article className="program-feature"><span className="program-label">ACCOMPAGNEMENT</span><div><p>Programme national</p><h3>Mourafaka</h3><span>Un appui post-création pour renforcer la gouvernance, la gestion et la pérennité des jeunes coopératives.</span><a href="#">Vérifier mon éligibilité <PortalIcon name="arrow" size={16}/></a></div></article>
          <article className="program-card"><span className="program-card-icon">✦</span><p>FORMATION</p><h3>Renforcez vos compétences</h3><span>Gestion, marketing digital, qualité et accès au marché.</span><a href="#">Voir le calendrier <PortalIcon name="arrow" size={16}/></a></article>
          <article className="program-card warm"><span className="program-card-icon">●</span><p>APPELS À PROJETS</p><h3>Financez votre prochaine étape</h3><span>Découvrez les opportunités adaptées à votre activité.</span><a href="#">Explorer les aides <PortalIcon name="arrow" size={16}/></a></article>
        </div>
      </section>

      <section className="expo-preview">
        <div className="section-heading"><div><p>EXPOSITIONS & MARCHÉS</p><h2>Des produits à découvrir.<br/>Des coopératives à rencontrer.</h2></div><a href="/expositions">Voir toutes les expositions <PortalIcon name="arrow" size={17}/></a></div>
        <div className="expo-preview-grid">
          <article className="preview-feature"><div><span>AGRICULTURE & TERROIR</span><h3>Marché des produits<br/>du terroir</h3><p>Ouarzazate · Automne 2026</p><a href="/expositions">Découvrir l’événement →</a></div><b>تعاون</b></article>
          <article className="preview-event"><span className="preview-date">À VENIR</span><div><small>ARTISANAT</small><h3>Rencontre des artisanes</h3><p>Marrakech</p></div><a href="/expositions">→</a></article>
          <article className="preview-apply"><span>POUR LES COOPÉRATIVES</span><h3>Exposez vos produits</h3><p>Candidatez à un stand et rencontrez de nouveaux clients et partenaires.</p><a href="/expositions#participer">Demander un stand →</a></article>
        </div>
      </section>

      <section className="resource-section" id="ressources">
        <div className="resource-map"><div className="map-art"><span className="map-pin pin-one"/><span className="map-pin pin-two"/><span className="map-pin pin-three"/><i>12</i></div><div><p className="section-tag">PRÈS DE CHEZ VOUS</p><h2>Un accompagnement dans chaque région.</h2><p>Trouvez votre délégation, consultez les horaires et prenez rendez-vous avec un conseiller.</p><a href="#"><PortalIcon name="map" size={18}/> Trouver ma délégation</a></div></div>
        <div className="resource-library"><span><PortalIcon name="book" size={24}/></span><div><p className="section-tag">DOCUMENTS OFFICIELS</p><h3>Formulaires, statuts et guide de gestion</h3><p>Les documents fournis sont maintenant accessibles en téléchargement.</p></div><a href="/ressources">Accéder à la bibliothèque <PortalIcon name="arrow" size={16}/></a></div>
      </section>
    </main>

    <footer className="portal-footer">
      <a className="portal-brand footer-brand" href="#"><span className="portal-logo"><i/><i/><i/></span><span><strong>Taâwoun</strong><small>Coopératives du Maroc</small></span></a>
      <p>La plateforme pratique pour créer et développer les coopératives marocaines.</p>
      <div><a href="#">Confidentialité</a><a href="#">Accessibilité</a><a href="#">Contact</a></div>
    </footer>
  </div>;
}
