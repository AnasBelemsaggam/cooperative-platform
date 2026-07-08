import { officialResources } from "@/features/portal/resource-data";
import type { OfficialResource } from "@/types/api";

const guideSections = [
  ["Documents juridiques", "Registre des membres et liste des souscripteurs"],
  ["Assemblées générales", "Procès-verbaux, présence, mandats et convocations"],
  ["Conseil d’administration", "Procès-verbaux des réunions et délibérations"],
  ["Registre local", "Immatriculation, modification et radiation"],
  ["Gestion courante", "Commandes, livraisons, factures, clients et fournisseurs"],
  ["Comptabilité", "Journaux de caisse, banque, stock et inventaire"],
];

export function ResourceLibrary({ resources = officialResources }: { resources?: OfficialResource[] }) {
  return <div className="library-page">
    <header className="subpage-header">
      <a href="/" className="subpage-brand"><span>ت</span><strong>Taâwoun</strong></a>
      <nav>
        <a href="/">Accueil</a>
        <a href="/creer">Créer ma coopérative</a>
        <a href="/expositions">Expositions</a>
        <a className="subpage-space" href="/dashboard">Mon espace</a>
      </nav>
    </header>
    <section className="library-hero">
      <p>BIBLIOTHÈQUE PRATIQUE</p>
      <h1>Les bons documents,<br/>au bon moment.</h1>
      <span>Formulaires, modèles et guides utiles pour créer et gérer une coopérative.</span>
    </section>
    <main className="library-content">
      <section>
        <div className="library-heading">
          <div>
            <p>DOCUMENTS FOURNIS</p>
            <h2>Documents officiels à télécharger</h2>
          </div>
          <span>{resources.length} ressources · reliées au backend</span>
        </div>
        <div className="resource-download-grid">
          {resources.map((resource, index) => (
            <a href={resource.file} target="_blank" className="download-card" key={resource.title}>
              <div className={`download-cover cover-${index + 1}`}>
                <span>PDF</span>
                <b>{resource.category}</b>
                <i>{String(index + 1).padStart(2, "0")}</i>
              </div>
              <div>
                <small>{resource.meta}</small>
                <h3>{resource.title}</h3>
                <p>{resource.description}</p>
                <strong>Télécharger <span>↓</span></strong>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section className="guide-index">
        <div className="guide-index-copy">
          <p>GUIDE DE GESTION</p>
          <h2>49 pages rendues plus simples.</h2>
          <span>Le guide transmis couvre les registres juridiques obligatoires et les modèles pratiques pour la gestion quotidienne.</span>
          <a href="/documents/guide-documents-cooperatives.pdf" target="_blank">Ouvrir le guide complet →</a>
        </div>
        <div className="guide-index-list">
          {guideSections.map(([title, text], index) => (
            <article key={title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <div>
                <strong>{title}</strong>
                <p>{text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="library-note">
        <span>i</span>
        <div>
          <strong>À propos de ces documents</strong>
          <p>Ces ressources sont fondées sur la loi n° 112.12 et ses textes d’application. Les formalités peuvent évoluer : confirmez les exigences auprès de l’administration compétente avant tout dépôt.</p>
        </div>
      </section>
    </main>
  </div>;
}
