# PFE / Stage Roadmap - Plateforme de gestion des demandes cooperatives

## Contexte

Ce projet est realise dans le cadre d'un stage court d'environ 1 mois. L'objectif n'est pas de reproduire tout un systeme national complet, mais de livrer un prototype solide, defendable et demonstrable d'une plateforme digitale pour les cooperatives.

Le bureau informatique est organise autour de deux sections :

- etude et developpement ;
- maintenance et exploitation.

Le projet s'inscrit principalement dans la section **etude et developpement**, car il porte sur l'analyse d'un besoin, la conception d'une application specifique, la mise en place d'une base de donnees et la realisation d'une interface web exploitable par les utilisateurs.

Le projet s'inspire de la logique des documents SDSI fournis :

- Analyse de l'existant et des besoins
- Definition des orientations
- Architecture cible
- Plan d'action court terme
- Mise en oeuvre progressive
- Conduite de changement et perspectives

## Sujet propose

**Conception et realisation d'une plateforme web de gestion et de suivi des demandes de creation de cooperatives.**

## Probleme traite

Les cooperatives ont besoin d'un parcours plus clair pour :

- deposer une demande de creation ;
- suivre l'etat du dossier ;
- televerser les documents demandes ;
- consulter les documents utiles et guides officiels ;
- decouvrir les expositions et opportunites de promotion.

De leur cote, les administrateurs ont besoin d'un espace pour :

- consulter les demandes ;
- verifier les informations ;
- valider ou demander correction des documents ;
- suivre les statistiques principales.

## Alignement avec les missions du bureau informatique

Le document "taches_bureau_informatique" presente plusieurs attributions du bureau informatique. Notre projet est coherent avec ces missions :

| Mission du bureau informatique | Application dans ce PFE |
| --- | --- |
| Suivi et coordination dans les processus d'informatisation | Digitalisation du depot et du suivi des demandes cooperatives |
| Etude et definition des besoins des services en materiel informatique et logiciels | Analyse des besoins des cooperatives et des administrateurs |
| Contribution au developpement d'applications specifiques | Realisation d'une application web specifique avec Next.js, PHP et SQL Server |
| Assistance et formation des utilisateurs | Preparation d'un espace simple, guide et documente pour les cooperatives |
| Gestion de l'infrastructure et securite du systeme d'information | Mise en place d'une authentification simple et separation admin/cooperative |

Ainsi, le projet n'est pas seulement un site web : il peut etre presente comme une action d'informatisation d'un processus administratif.

## Objectifs fonctionnels

### Espace cooperative

- Creation de compte cooperative
- Connexion
- Depot d'une demande de creation
- Upload des documents du dossier
- Suivi des demandes personnelles
- Consultation des documents officiels
- Consultation des expositions

### Espace administrateur

- Connexion administrateur
- Tableau de bord
- Liste des demandes
- Detail d'une demande
- Validation administrative du statut
- Verification documentaire : manquant, recu, valide, a corriger

## Objectifs techniques

- Frontend : Next.js
- Backend : PHP MVC
- Base de donnees : Microsoft SQL Server
- Architecture organisee : controllers, services, repositories, routes, migrations
- API REST entre frontend et backend
- Gestion des fichiers uploades
- Authentification simple par token

## Limites du stage 1 mois

Le projet doit rester realiste. Les elements suivants peuvent etre presentes comme perspectives :

- securite avancee et permissions strictes cote backend ;
- workflow complet multi-agents ;
- notifications email/SMS ;
- signature electronique ;
- integration avec services publics externes ;
- statistiques avancees ;
- hebergement production.

## Planning 1 mois

### Semaine 1 - Analyse et conception

- Comprendre le besoin
- Etudier les documents officiels
- Definir les acteurs : cooperative, administrateur
- Definir les cas d'utilisation
- Concevoir l'architecture technique
- Preparer la base SQL Server

### Semaine 2 - Frontend principal

- Page d'accueil
- Page de creation de demande
- Bibliotheque de documents
- Page expositions
- Design coherent inspire institutionnel, mais plus pratique

### Semaine 3 - Backend et base de donnees

- API PHP MVC
- Connexion SQL Server
- Tables principales
- Depot des demandes
- Liste et detail des demandes
- Upload des documents

### Semaine 4 - Dashboard, auth et finalisation

- Login/register
- Separation admin/cooperative
- Dashboard administrateur
- Espace mon dossier
- Tests
- Documentation GitHub
- Preparation du rapport PFE et presentation

## Plan propose pour le rapport PFE

1. Introduction generale
2. Presentation de l'organisme / contexte
3. Problematique
4. Objectifs du projet
5. Analyse de l'existant
6. Analyse des besoins
7. Conception UML
   - diagramme de cas d'utilisation
   - diagramme de classes
   - diagramme de sequence
   - modele relationnel
8. Architecture technique
9. Realisation
   - frontend
   - backend
   - base de donnees
   - authentification
   - upload documents
10. Tests et validation
11. Limites et perspectives
12. Conclusion

## Livrables attendus

- Code source sur GitHub
- Base SQL Server avec scripts de migration
- Application fonctionnelle localement
- README d'installation
- Rapport PFE
- Presentation PowerPoint
- Demonstration video ou captures d'ecran
