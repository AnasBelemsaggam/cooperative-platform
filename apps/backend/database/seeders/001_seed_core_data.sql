USE cooperative;
GO

IF NOT EXISTS (SELECT 1 FROM roles WHERE name = N'admin')
BEGIN
    INSERT INTO roles (name) VALUES (N'admin'), (N'cooperative'), (N'agent');
END
GO

IF NOT EXISTS (SELECT 1 FROM regions WHERE name = N'Drâa-Tafilalet')
BEGIN
    INSERT INTO regions (name)
    VALUES (N'Drâa-Tafilalet'), (N'Marrakech-Safi'), (N'Souss-Massa');
END
GO

IF NOT EXISTS (SELECT 1 FROM categories WHERE name = N'Agriculture & terroir')
BEGIN
    INSERT INTO categories (name, description)
    VALUES
        (N'Agriculture & terroir', N'Produits locaux, transformation alimentaire et valorisation du terroir.'),
        (N'Artisanat', N'Textile, décoration, vannerie, design et savoir-faire manuel.'),
        (N'Multi-secteurs', N'Événements ouverts à plusieurs familles de coopératives.');
END
GO

IF NOT EXISTS (SELECT 1 FROM exhibitions WHERE slug = N'marche-produits-terroir-ouarzazate-2026')
BEGIN
    INSERT INTO exhibitions
        (slug, title, location, region, period, category, summary, audience, status, stand_applications_close_at, is_featured)
    VALUES
        (
            N'marche-produits-terroir-ouarzazate-2026',
            N'Marché des produits du terroir',
            N'Ouarzazate',
            N'Drâa-Tafilalet',
            N'Automne 2026',
            N'Agriculture & terroir',
            N'Une vitrine régionale pour le miel, les dattes, le safran, les huiles et les produits transformés.',
            N'Acheteurs, hôtels, restaurants, distributeurs et visiteurs grand public.',
            N'open',
            '2026-09-15',
            1
        ),
        (
            N'rencontre-artisanes-marrakech-2026',
            N'Rencontre des artisanes',
            N'Marrakech',
            N'Marrakech-Safi',
            N'Programmation à venir',
            N'Artisanat',
            N'Un événement dédié au textile, à la décoration, à la vannerie et aux savoir-faire féminins.',
            N'Boutiques, concept stores, designers, touristes et partenaires institutionnels.',
            N'planned',
            NULL,
            0
        ),
        (
            N'forum-cooperatif-regional-agadir-2026',
            N'Forum coopératif régional',
            N'Agadir',
            N'Souss-Massa',
            N'Programmation à venir',
            N'Multi-secteurs',
            N'Stands, rencontres B2B, ateliers de gestion et opportunités commerciales pour les coopératives.',
            N'Coopératives, acheteurs professionnels, institutions, financeurs et médias locaux.',
            N'planned',
            NULL,
            0
        );
END
GO

IF NOT EXISTS (SELECT 1 FROM official_documents WHERE title = N'Procédure de création')
BEGIN
    INSERT INTO official_documents (title, description, file_path, meta, category, sort_order)
    VALUES
        (N'Procédure de création', N'Les six étapes officielles et les pièces du dossier juridique.', N'/documents/procedure-creation-cooperative.pdf', N'PDF · 4 pages', N'Création', 1),
        (N'Demande d’approbation de la dénomination', N'Formulaire officiel avec trois propositions de nom et récépissé.', N'/documents/demande-approbation-denomination.pdf', N'PDF · 2 pages', N'Formulaire', 2),
        (N'Statut type d’une coopérative', N'Modèle couvrant constitution, capital, membres et gouvernance.', N'/documents/statut-type-cooperative.pdf', N'PDF · 7 pages', N'Modèle', 3),
        (N'Guide des documents des coopératives', N'Registres, assemblées, immatriculation et modèles de gestion.', N'/documents/guide-documents-cooperatives.pdf', N'PDF · 49 pages', N'Guide', 4);
END
GO
