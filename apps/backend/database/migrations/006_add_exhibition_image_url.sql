USE cooperative;
GO

IF COL_LENGTH(N'dbo.exhibitions', N'image_url') IS NULL
BEGIN
    ALTER TABLE dbo.exhibitions
    ADD image_url NVARCHAR(500) NULL;
END
GO
