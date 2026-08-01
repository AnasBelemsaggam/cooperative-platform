USE cooperative;
GO

IF OBJECT_ID(N'dbo.request_activity_logs', N'U') IS NULL
BEGIN
    CREATE TABLE request_activity_logs (
        id INT IDENTITY(1,1) PRIMARY KEY,
        request_id INT NOT NULL,
        user_id INT NULL,
        action NVARCHAR(80) NOT NULL,
        field NVARCHAR(120) NULL,
        old_value NVARCHAR(500) NULL,
        new_value NVARCHAR(500) NULL,
        note NVARCHAR(1000) NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT fk_activity_logs_requests FOREIGN KEY (request_id) REFERENCES cooperative_requests(id),
        CONSTRAINT fk_activity_logs_users FOREIGN KEY (user_id) REFERENCES users(id)
    );
END
GO
