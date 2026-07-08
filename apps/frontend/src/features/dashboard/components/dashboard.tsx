import type { ReactNode } from "react";
import type { CooperativeRequest } from "@/types/api";

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    home: <><path d="M3 11 12 3l9 8"/><path d="M5.5 9.5V21h13V9.5M9 21v-7h6v7"/></>,
    members: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></>,
    wallet: <><path d="M20 7V5a2 2 0 0 0-2-2H5a3 3 0 0 0 0 6h15v12H5a3 3 0 0 1-3-3V6"/><path d="M16 14h2"/></>,
    projects: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 17.5h7M17.5 14v7"/></>,
    chart: <><path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/></>,
    report: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19 15a2 2 2 0 0 0 .4 2l-2.5 2.5a2 2 0 0 0-2-.4 2 2 0 0 0-1 1.7V21h-4v-.2A2 2 0 0 0 9 19.1a2 2 0 0 0-2 .4L4.5 17a2 2 0 0 0 .4-2 2 2 0 0 0-1.7-1H3v-4h.2A2 2 0 0 0 4.9 9a2 2 0 0 0-.4-2L7 4.5a2 2 0 0 0 2 .4A2 2 0 0 0 10 3.2V3h4v.2A2 2 0 0 0 15 4.9a2 2 0 0 0 2-.4L19.5 7a2 2 0 0 0-.4 2 2 2 0 0 0 1.7 1h.2v4h-.2A2 2 0 0 0 19 15z"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    arrow: <path d="m9 18 6-6-6-6"/>,
    dots: <><circle cx="5" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1" fill="currentColor" stroke="none"/></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

const statusLabels: Record<string, { label: string; progress: number; color: string }> = {
  draft: { label: "Brouillon", progress: 15, color: "#9aa7a2" },
  submitted: { label: "Déposée", progress: 35, color: "#e9804b" },
  under_review: { label: "En traitement", progress: 68, color: "#e3ad42" },
  approved: { label: "Approuvée", progress: 100, color: "#3d806d" },
  rejected: { label: "Rejetée", progress: 45, color: "#b95847" },
};

function requestReference(request: CooperativeRequest) {
  return request.payload?.reference ?? `COOP-${String(request.cooperativeId).padStart(4, "0")}`;
}

function formatDate(value: string | null) {
  if (!value) return "Non déposée";
  return new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));
}

function initials(name: string) {
  return name.split(" ").filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "CO";
}

function Sidebar({ total }: { total: number }) {
  const links = [["home", "Vue générale"], ["report", "Demandes"], ["members", "Coopératives"], ["projects", "Documents"], ["chart", "Statistiques"]];
  return <aside className="sidebar">
    <a className="brand" href="/"><span className="brand-mark"><i/><i/><i/></span>Taâwoun</a>
    <nav><p className="nav-label">Espace</p>{links.map(([icon, label], i) => <a className={`nav-link ${i === 0 ? "active" : ""}`} href="#" key={label}><Icon name={icon}/>{label}{label === "Demandes" && <b>{total}</b>}</a>)}<p className="nav-label second">Gestion</p><a className="nav-link" href="/ressources"><Icon name="report"/>Ressources</a><a className="nav-link" href="/expositions"><Icon name="settings"/>Expositions</a></nav>
    <div className="help-card"><span>✦</span><strong>Besoin d’aide ?</strong><p>Consultez le guide officiel des documents coopératifs.</p><a href="/ressources">Ouvrir le guide <Icon name="arrow" size={14}/></a></div>
    <div className="user-card"><span className="avatar dark">AD</span><span><strong>Administrateur</strong><small>Suivi des demandes</small></span><Icon name="dots"/></div>
  </aside>;
}

export function Dashboard({ requests }: { requests: CooperativeRequest[] }) {
  const submitted = requests.filter(request => request.status === "submitted").length;
  const approved = requests.filter(request => request.status === "approved").length;
  const members = requests.reduce((total, request) => total + (request.membersCount ?? 0), 0);
  const womenAverage = requests.length ? Math.round(requests.reduce((total, request) => total + (request.womenRate ?? 0), 0) / requests.length) : 0;

  const stats = [
    ["Demandes reçues", String(requests.length), "Depuis SQL Server", "report", "green"],
    ["En attente", String(submitted), "À examiner", "wallet", "orange"],
    ["Membres déclarés", String(members), "Dans les dossiers", "members", "blue"],
    ["Taux femmes moyen", `${womenAverage}%`, approved ? `${approved} approuvée(s)` : "Impact à suivre", "chart", "purple"],
  ];

  return <div className="dashboard"><Sidebar total={requests.length}/><main className="content">
    <header className="topbar"><button className="mobile-brand">T</button><label className="search"><Icon name="search" size={19}/><input placeholder="Rechercher une coopérative, une demande..."/></label><div className="top-actions"><button className="icon-button" aria-label="Notifications"><Icon name="bell"/><i/></button><a className="primary-button" href="/creer"><Icon name="plus" size={18}/>Nouvelle demande</a></div></header>
    <div className="page">
      <section className="welcome"><div><p className="date">TABLEAU DE BORD</p><h1>Suivi des demandes coopératives.</h1><p>Les dossiers affichés ici proviennent directement de SQL Server.</p></div><a className="secondary-button" href="/creer">Déposer une demande <span>→</span></a></section>
      <section className="stats-grid">{stats.map(([label, value, change, icon, tone]) => <article className="stat-card" key={label}><div className={`stat-icon ${tone}`}><Icon name={icon}/></div><div><p>{label}</p><strong>{value}</strong><small>{change}</small></div></article>)}</section>
      <div className="main-grid">
        <section className="panel projects-panel">
          <div className="panel-header"><div><h2>Demandes récentes</h2><p>Suivez l’avancement des créations de coopératives.</p></div><a href="/creer">Créer <Icon name="arrow" size={15}/></a></div>
          <div className="project-list">
            {requests.length === 0 ? <div className="empty-dashboard"><strong>Aucune demande pour le moment.</strong><p>Déposez une première demande depuis la page “Créer ma coopérative”.</p><a href="/creer">Commencer maintenant →</a></div> : requests.map(request => {
              const status = statusLabels[request.status] ?? statusLabels.submitted;
              return <a className="project-row request-row-link" href={`/dashboard/demandes/${request.id}`} key={request.id}><span className="project-symbol" style={{background:`${status.color}18`,color:status.color}}>◆</span><div className="project-main"><div className="project-title"><span><strong>{request.cooperativeName}</strong><small>{requestReference(request)} · {request.address ?? "Adresse non renseignée"}</small></span><b>{status.label}</b></div><div className="progress"><i style={{width:`${status.progress}%`,background:status.color}}/></div><div className="project-meta"><span>Membres <b>{request.membersCount ?? 0}</b></span><span>Dépôt <b>{formatDate(request.submittedAt)}</b></span></div></div><span className="row-action"><Icon name="arrow"/></span></a>;
            })}
          </div>
        </section>
        <section className="panel activity-panel"><div className="panel-header"><div><h2>Activité récente</h2><p>Derniers dossiers enregistrés.</p></div><span className="row-action"><Icon name="dots"/></span></div><div className="activity-list">{requests.slice(0, 5).map(request => <a className="activity activity-link" href={`/dashboard/demandes/${request.id}`} key={request.id}><span className="avatar mint">{initials(request.cooperativeName)}</span><div><p><strong>{request.cooperativeName}</strong> a déposé une demande de création</p><small>{formatDate(request.submittedAt)} · {request.membersCount ?? 0} membres</small></div></a>)}{requests.length === 0 && <article className="activity"><span className="avatar peach">i</span><div><p><strong>En attente de données</strong> aucune demande enregistrée.</p><small>Le prochain dépôt apparaîtra ici.</small></div></article>}</div><a className="activity-button" href="/creer">Ajouter une demande</a></section>
      </div>
      <section className="insight-card"><div className="insight-art"><i/><i/><span>✦</span></div><div><p>PROCHAINE ÉTAPE</p><h2>Validation administrative active</h2><span>Ouvrez une demande pour modifier son statut et suivre la revue depuis SQL Server.</span></div><a href={requests[0] ? `/dashboard/demandes/${requests[0].id}` : "/creer"}>Ouvrir un dossier <Icon name="arrow" size={16}/></a></section>
    </div>
  </main></div>;
}
