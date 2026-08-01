USE cooperative;
GO

IF OBJECT_ID(N'dbo.resources', N'U') IS NOT NULL
   AND OBJECT_ID(N'dbo.official_documents', N'U') IS NULL
BEGIN
    EXEC sp_rename N'dbo.resources', N'official_documents';
END
GO

IF OBJECT_ID(N'dbo.official_documents', N'U') IS NULL
BEGIN
    CREATE TABLE official_documents (
        id INT IDENTITY(1,1) PRIMARY KEY,
        title NVARCHAR(220) NOT NULL,
        description NVARCHAR(700) NOT NULL,
        file_path NVARCHAR(500) NOT NULL,
        meta NVARCHAR(100) NOT NULL,
        category NVARCHAR(120) NOT NULL,
        sort_order INT NOT NULL DEFAULT 0,
        created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
    );
END
GO
