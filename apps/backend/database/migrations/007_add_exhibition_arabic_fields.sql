USE cooperative;
GO

IF COL_LENGTH(N'dbo.exhibitions', N'title_ar') IS NULL
    ALTER TABLE dbo.exhibitions ADD title_ar NVARCHAR(220) NULL;
GO
IF COL_LENGTH(N'dbo.exhibitions', N'location_ar') IS NULL
    ALTER TABLE dbo.exhibitions ADD location_ar NVARCHAR(160) NULL;
GO
IF COL_LENGTH(N'dbo.exhibitions', N'region_ar') IS NULL
    ALTER TABLE dbo.exhibitions ADD region_ar NVARCHAR(160) NULL;
GO
IF COL_LENGTH(N'dbo.exhibitions', N'period_ar') IS NULL
    ALTER TABLE dbo.exhibitions ADD period_ar NVARCHAR(120) NULL;
GO
IF COL_LENGTH(N'dbo.exhibitions', N'category_ar') IS NULL
    ALTER TABLE dbo.exhibitions ADD category_ar NVARCHAR(140) NULL;
GO
IF COL_LENGTH(N'dbo.exhibitions', N'summary_ar') IS NULL
    ALTER TABLE dbo.exhibitions ADD summary_ar NVARCHAR(700) NULL;
GO
IF COL_LENGTH(N'dbo.exhibitions', N'audience_ar') IS NULL
    ALTER TABLE dbo.exhibitions ADD audience_ar NVARCHAR(700) NULL;
GO

UPDATE dbo.exhibitions
SET title_ar = COALESCE(title_ar, N'معرض المنتجات المجالية'),
    location_ar = COALESCE(location_ar, N'ورزازات'),
    region_ar = COALESCE(region_ar, N'درعة تافيلالت'),
    period_ar = COALESCE(period_ar, N'خريف 2026'),
    category_ar = COALESCE(category_ar, N'الفلاحة والمنتجات المجالية'),
    summary_ar = COALESCE(summary_ar, N'فضاء جهوي للعسل والتمور والزعفران والزيوت والمنتجات المحولة.'),
    audience_ar = COALESCE(audience_ar, N'المشترون، الفنادق، المطاعم، الموزعون والزوار.')
WHERE slug = N'marche-produits-terroir-ouarzazate-2026';
GO

UPDATE dbo.exhibitions
SET title_ar = COALESCE(title_ar, N'لقاء الصانعات التقليديات'),
    location_ar = COALESCE(location_ar, N'مراكش'),
    region_ar = COALESCE(region_ar, N'مراكش آسفي'),
    period_ar = COALESCE(period_ar, N'برمجة قادمة'),
    category_ar = COALESCE(category_ar, N'الصناعة التقليدية'),
    summary_ar = COALESCE(summary_ar, N'حدث مخصص للنسيج والديكور والخوص والمعارف النسائية.'),
    audience_ar = COALESCE(audience_ar, N'المتاجر، المصممون، السياح والشركاء المؤسساتيون.')
WHERE slug = N'rencontre-artisanes-marrakech-2026';
GO

UPDATE dbo.exhibitions
SET title_ar = COALESCE(title_ar, N'المنتدى الجهوي للتعاونيات'),
    location_ar = COALESCE(location_ar, N'أكادير'),
    region_ar = COALESCE(region_ar, N'سوس ماسة'),
    period_ar = COALESCE(period_ar, N'برمجة قادمة'),
    category_ar = COALESCE(category_ar, N'متعدد القطاعات'),
    summary_ar = COALESCE(summary_ar, N'أروقة ولقاءات مهنية وورشات تدبير وفرص تجارية للتعاونيات.'),
    audience_ar = COALESCE(audience_ar, N'التعاونيات، المشترون المهنيون، المؤسسات ووسائل الإعلام المحلية.')
WHERE slug = N'forum-cooperatif-regional-agadir-2026';
GO
