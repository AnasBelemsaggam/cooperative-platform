USE cooperative;
GO

/*
    Presentation data cleanup
    -------------------------
    Run this script only when you want a clean demo/presentation database.
    It replaces obvious test requests such as test1/test2/test11 with realistic
    cooperative names and professional notes, without deleting the requests.
*/

DECLARE @demo TABLE (
    row_num INT PRIMARY KEY,
    cooperative_name NVARCHAR(220),
    category_name NVARCHAR(140),
    region NVARCHAR(140),
    province NVARCHAR(140),
    address NVARCHAR(500),
    members_count INT,
    women_rate DECIMAL(5,2),
    activity_description NVARCHAR(MAX),
    contact_name NVARCHAR(180),
    phone NVARCHAR(40),
    email NVARCHAR(180),
    status NVARCHAR(40)
);

INSERT INTO @demo
    (row_num, cooperative_name, category_name, region, province, address, members_count, women_rate, activity_description, contact_name, phone, email, status)
VALUES
    (1, N'Coopérative Taznakht Safran', N'Agriculture & terroir', N'Drâa-Tafilalet', N'Ouarzazate', N'Taznakht, province d’Ouarzazate', 82, 35, N'Production, conditionnement et commercialisation du safran local.', N'Fatima Ait Lahcen', N'0601020304', N'contact@safran-taznakht.ma', N'under_review'),
    (2, N'Coopérative Dattes Ferkla', N'Agriculture & terroir', N'Drâa-Tafilalet', N'Tinghir', N'Ferkla, province de Tinghir', 160, 28, N'Valorisation des dattes, tri, emballage et vente directe.', N'Mohamed El Amrani', N'0602030405', N'contact@dattes-ferkla.ma', N'approved'),
    (3, N'Coopérative Rose Mgouna', N'Agriculture & terroir', N'Drâa-Tafilalet', N'Tinghir', N'Kelaat M’Gouna, vallée des roses', 80, 55, N'Distillation de la rose à parfum et fabrication de produits naturels.', N'Amina Bouhaddou', N'0603040506', N'contact@rose-mgouna.ma', N'documents_missing'),
    (4, N'Coopérative Miel Atlas', N'Agriculture & terroir', N'Drâa-Tafilalet', N'Ouarzazate', N'Amerzgane, province d’Ouarzazate', 24, 20, N'Apiculture, récolte du miel et promotion des produits de la ruche.', N'Youssef Ait Omar', N'0604050607', N'contact@miel-atlas.ma', N'submitted'),
    (5, N'Coopérative Artisanat Ouarzazate', N'Artisanat', N'Drâa-Tafilalet', N'Ouarzazate', N'Centre artisanal d’Ouarzazate', 38, 70, N'Vannerie, tissage et produits artisanaux réalisés par des femmes de la région.', N'Khadija Benali', N'0605060708', N'contact@artisanat-ouarzazate.ma', N'awaiting_correction');

;WITH test_requests AS (
    SELECT
        cr.id AS request_id,
        cr.cooperative_id,
        ROW_NUMBER() OVER (ORDER BY cr.created_at DESC, cr.id DESC) AS row_num
    FROM cooperative_requests cr
    INNER JOIN cooperatives c ON c.id = cr.cooperative_id
    WHERE
        LOWER(c.name) LIKE N'test%'
        OR LOWER(c.address) IN (N'vhgv', N'bffiufhi', N'bdhvdv', N'hduv')
        OR LOWER(c.description) IN (N'yfjj', N'vsvbcsyu')
        OR LOWER(JSON_VALUE(cr.payload, '$.cooperativeName')) LIKE N'test%'
)
UPDATE c
SET
    c.name = d.cooperative_name,
    c.address = d.address,
    c.members_count = d.members_count,
    c.women_rate = d.women_rate,
    c.description = d.activity_description,
    c.updated_at = SYSUTCDATETIME()
FROM cooperatives c
INNER JOIN test_requests tr ON tr.cooperative_id = c.id
INNER JOIN @demo d ON d.row_num = tr.row_num;
GO

DECLARE @demo_payload TABLE (
    row_num INT PRIMARY KEY,
    cooperative_name NVARCHAR(220),
    category_name NVARCHAR(140),
    region NVARCHAR(140),
    province NVARCHAR(140),
    address NVARCHAR(500),
    members_count INT,
    women_rate DECIMAL(5,2),
    activity_description NVARCHAR(MAX),
    contact_name NVARCHAR(180),
    phone NVARCHAR(40),
    email NVARCHAR(180),
    status NVARCHAR(40)
);

INSERT INTO @demo_payload
    (row_num, cooperative_name, category_name, region, province, address, members_count, women_rate, activity_description, contact_name, phone, email, status)
VALUES
    (1, N'Coopérative Taznakht Safran', N'Agriculture & terroir', N'Drâa-Tafilalet', N'Ouarzazate', N'Taznakht, province d’Ouarzazate', 82, 35, N'Production, conditionnement et commercialisation du safran local.', N'Fatima Ait Lahcen', N'0601020304', N'contact@safran-taznakht.ma', N'under_review'),
    (2, N'Coopérative Dattes Ferkla', N'Agriculture & terroir', N'Drâa-Tafilalet', N'Tinghir', N'Ferkla, province de Tinghir', 160, 28, N'Valorisation des dattes, tri, emballage et vente directe.', N'Mohamed El Amrani', N'0602030405', N'contact@dattes-ferkla.ma', N'approved'),
    (3, N'Coopérative Rose Mgouna', N'Agriculture & terroir', N'Drâa-Tafilalet', N'Tinghir', N'Kelaat M’Gouna, vallée des roses', 80, 55, N'Distillation de la rose à parfum et fabrication de produits naturels.', N'Amina Bouhaddou', N'0603040506', N'contact@rose-mgouna.ma', N'documents_missing'),
    (4, N'Coopérative Miel Atlas', N'Agriculture & terroir', N'Drâa-Tafilalet', N'Ouarzazate', N'Amerzgane, province d’Ouarzazate', 24, 20, N'Apiculture, récolte du miel et promotion des produits de la ruche.', N'Youssef Ait Omar', N'0604050607', N'contact@miel-atlas.ma', N'submitted'),
    (5, N'Coopérative Artisanat Ouarzazate', N'Artisanat', N'Drâa-Tafilalet', N'Ouarzazate', N'Centre artisanal d’Ouarzazate', 38, 70, N'Vannerie, tissage et produits artisanaux réalisés par des femmes de la région.', N'Khadija Benali', N'0605060708', N'contact@artisanat-ouarzazate.ma', N'awaiting_correction');

;WITH test_requests AS (
    SELECT
        cr.id AS request_id,
        ROW_NUMBER() OVER (ORDER BY cr.created_at DESC, cr.id DESC) AS row_num
    FROM cooperative_requests cr
    INNER JOIN cooperatives c ON c.id = cr.cooperative_id
    WHERE
        LOWER(c.name) LIKE N'test%'
        OR LOWER(c.address) IN (N'vhgv', N'bffiufhi', N'bdhvdv', N'hduv')
        OR LOWER(c.description) IN (N'yfjj', N'vsvbcsyu')
        OR LOWER(JSON_VALUE(cr.payload, '$.cooperativeName')) LIKE N'test%'
)
UPDATE cr
SET
    cr.status = d.status,
    cr.payload = JSON_MODIFY(JSON_MODIFY(JSON_MODIFY(JSON_MODIFY(JSON_MODIFY(JSON_MODIFY(JSON_MODIFY(JSON_MODIFY(JSON_MODIFY(JSON_MODIFY(JSON_MODIFY(JSON_MODIFY(
        COALESCE(NULLIF(cr.payload, N''), N'{}'),
        '$.cooperativeName', d.cooperative_name),
        '$.categoryName', d.category_name),
        '$.region', d.region),
        '$.province', d.province),
        '$.address', d.address),
        '$.membersCount', d.members_count),
        '$.womenRate', d.women_rate),
        '$.activityDescription', d.activity_description),
        '$.contactName', d.contact_name),
        '$.fullName', d.contact_name),
        '$.phone', d.phone),
        '$.email', d.email),
    cr.updated_at = SYSUTCDATETIME()
FROM cooperative_requests cr
INNER JOIN test_requests tr ON tr.request_id = cr.id
INNER JOIN @demo_payload d ON d.row_num = tr.row_num;
GO

UPDATE request_activity_logs
SET note =
    CASE
        WHEN LOWER(note) IN (N'good', N'bien') THEN N'Dossier vérifié par l’administration.'
        WHEN LOWER(note) IN (N'btbtukh', N'incomplets') THEN N'Des pièces complémentaires sont demandées.'
        ELSE note
    END
WHERE LOWER(note) IN (N'good', N'bien', N'btbtukh', N'incomplets');
GO

UPDATE request_activity_logs
SET old_value = NULL
WHERE LOWER(old_value) LIKE N'test%';
GO

PRINT N'Données de présentation nettoyées avec succès.';
GO
