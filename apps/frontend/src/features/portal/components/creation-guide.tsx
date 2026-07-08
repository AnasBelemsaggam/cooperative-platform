import { CooperativeRequestForm } from "@/features/portal/components/cooperative-request-form";
import { creationSteps } from "@/features/portal/resource-data";

export function CreationGuide() {
  return <div className="guide-page">
    <header className="subpage-header">
      <a href="/" className="subpage-brand"><span>ت</span><strong>Taâwoun</strong></a>
      <nav><a href="/">Accueil</a><a href="/ressources">Documents officiels</a><a href="/expositions">Expositions</a><a className="subpage-space" href="/dashboard">Mon espace</a></nav>
    </header>

    <section className="guide-hero">
      <div>
        <p>GUIDE DE CRÉATION</p>
        <h1>Créez votre coopérative,<br/>une étape à la fois.</h1>
        <span>Un parcours pratique établi à partir de la procédure officielle et de la loi n° 112.12 relative aux coopératives.</span>
      </div>
      <aside>
        <strong>Avant de commencer</strong>
        <ul>
          <li>Préparez trois propositions de nom</li>
          <li>Identifiez les membres fondateurs</li>
          <li>Définissez le secteur et l’objectif principal</li>
        </ul>
        <a href="/documents/procedure-creation-cooperative.pdf" target="_blank">Télécharger la procédure PDF ↗</a>
      </aside>
    </section>

    <main className="guide-content">
      <CooperativeRequestForm />

      <div className="guide-intro">
        <div><p>VOTRE PARCOURS</p><h2>Les 6 étapes officielles</h2></div>
        <span>Les délais et pièces ci-dessous proviennent des documents transmis. Vérifiez toujours les exigences auprès du service compétent avant le dépôt.</span>
      </div>

      <div className="official-timeline">
        {creationSteps.map((step, index) => (
          <article key={step.number}>
            <div className="timeline-number"><span>{step.number}</span>{index < creationSteps.length - 1 && <i/>}</div>
            <div className="timeline-card">
              <div className="timeline-title">
                <div><small>ÉTAPE {step.number}</small><h3>{step.title}</h3><p>{step.detail}</p></div>
                {index === 0 && <b>DÉLAI : 2 JOURS</b>}{index === 2 && <b>DÉLAI : 5 JOURS</b>}
              </div>
              <div className="document-checklist"><strong>Pièces à préparer</strong><ul>{step.documents.map(document => <li key={document}><span>✓</span>{document}</li>)}</ul></div>
              {index === 0 && <div className="step-downloads"><a href="/documents/demande-approbation-denomination.pdf" target="_blank"><span>PDF</span><div><strong>Demande d’approbation</strong><small>Formulaire officiel · 2 pages</small></div><b>↓</b></a></div>}
              {index === 1 && <div className="step-downloads"><a href="/documents/statut-type-cooperative.pdf" target="_blank"><span>PDF</span><div><strong>Statut type</strong><small>Modèle officiel · 7 pages</small></div><b>↓</b></a></div>}
            </div>
          </article>
        ))}
      </div>

      <section className="legal-dossier">
        <div><p>CHECKLIST FINALE</p><h2>Le dossier juridique</h2><span>Avant le dépôt, vérifiez que votre dossier rassemble tous les éléments requis.</span></div>
        <div className="dossier-grid">{["Statuts signés et approuvés","Liste des membres et parts souscrites","Copies des pièces d’identité","Identité des organes de gestion","Certificat bancaire du capital","Récépissé de l’autorité locale","Attestation de dénomination"].map((item,index)=><span key={item}><b>{String(index+1).padStart(2,"0")}</b>{item}</span>)}</div>
      </section>

      <section className="guide-cta">
        <div><p>PRÊT À COMMENCER ?</p><h2>Préparez votre première demande.</h2><span>L’attestation de dénomination est valable 60 jours à compter de sa délivrance.</span></div>
        <a href="/documents/demande-approbation-denomination.pdf" target="_blank">Télécharger le formulaire →</a>
      </section>
    </main>
  </div>;
}
