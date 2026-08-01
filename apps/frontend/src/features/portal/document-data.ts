export const creationSteps = [
  {
    number: "01",
    title: "Faire approuver la dénomination",
    summary: "Proposez trois noms en arabe et en lettres latines.",
    detail:
      "L’Office statue sous deux jours. L’attestation approuvée est valable 60 jours et peut être prorogée une fois.",
    documents: ["Demande d’approbation", "Identité des signataires", "Secteur, objectif et province"],
  },
  {
    number: "02",
    title: "Constituer la coopérative",
    summary: "Signez les statuts et arrêtez la liste des souscripteurs.",
    detail:
      "Tous les membres fondateurs ou leurs mandataires signent les statuts. Le capital souscrit est détaillé pour chaque membre.",
    documents: ["Statuts signés", "Liste des membres", "PV des apports en nature, si applicable"],
  },
  {
    number: "03",
    title: "Déposer les fonds",
    summary: "Ouvrez un compte bancaire bloqué au nom de la coopérative.",
    detail: "Les fonds issus de la libération des parts sont déposés dans les cinq jours. La banque remet un certificat.",
    documents: ["Certificat bancaire", "Capital souscrit", "Capital libéré"],
  },
  {
    number: "04",
    title: "Déposer le dossier localement",
    summary: "Remettez le dossier à l’autorité administrative du siège.",
    detail:
      "Le dépôt est effectué dans le ressort du siège de la coopérative. Un récépissé est remis immédiatement.",
    documents: ["Dossier juridique", "Pièces d’identité", "Récépissé de dépôt"],
  },
  {
    number: "05",
    title: "Immatriculer la coopérative",
    summary: "Déposez la demande au registre local des coopératives.",
    detail: "Préparez trois copies de la demande, un exemplaire des pièces exigées et deux copies conformes.",
    documents: ["Demande en 3 copies", "Pièces originales", "Deux copies conformes"],
  },
  {
    number: "06",
    title: "Aviser les administrations",
    summary: "Informez les services régionaux et l’administration technique.",
    detail: "Après immatriculation, transmettez une copie de l’inscription aux services compétents.",
    documents: ["Copie de l’inscription", "Notification régionale", "Notification technique"],
  },
];

export const officialDocuments = [
  {
    title: "Procédure de création",
    description: "Les six étapes officielles et les pièces du dossier juridique.",
    file: "/documents/procedure-creation-cooperative.pdf",
    meta: "PDF · 4 pages",
    category: "Création",
  },
  {
    title: "Demande d’approbation de la dénomination",
    description: "Formulaire officiel avec trois propositions de nom et récépissé.",
    file: "/documents/demande-approbation-denomination.pdf",
    meta: "PDF · 2 pages",
    category: "Formulaire",
  },
  {
    title: "Statut type d’une coopérative",
    description: "Modèle couvrant constitution, capital, membres et gouvernance.",
    file: "/documents/statut-type-cooperative.pdf",
    meta: "PDF · 7 pages",
    category: "Modèle",
  },
  {
    title: "Guide des documents des coopératives",
    description: "Registres, assemblées, immatriculation et modèles de gestion.",
    file: "/documents/guide-documents-cooperatives.pdf",
    meta: "PDF · 49 pages",
    category: "Guide",
  },
];
