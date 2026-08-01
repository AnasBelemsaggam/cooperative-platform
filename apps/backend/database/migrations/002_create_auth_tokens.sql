USE cooperative;
GO

IF OBJECT_ID(N'auth_tokens', N'U') IS NULL
BEGIN
    CREATE TABLE auth_tokens (
        id INT IDENTITY(1,1) PRIMARY KEY,
        user_id INT NOT NULL,
        token_hash NVARCHAR(255) NOT NULL UNIQUE,
        name NVARCHAR(120) NOT NULL DEFAULT N'web',
        expires_at DATETIME2 NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        revoked_at DATETIME2 NULL,
        CONSTRAINT fk_auth_tokens_users FOREIGN KEY (user_id) REFERENCES users(id)
    );
END
GO
