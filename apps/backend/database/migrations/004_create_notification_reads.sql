USE cooperative;
GO

IF OBJECT_ID(N'dbo.notification_reads', N'U') IS NULL
BEGIN
    CREATE TABLE notification_reads (
        id INT IDENTITY(1,1) PRIMARY KEY,
        activity_log_id INT NOT NULL,
        user_id INT NOT NULL,
        read_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT uq_notification_reads UNIQUE (activity_log_id, user_id),
        CONSTRAINT fk_notification_reads_activity FOREIGN KEY (activity_log_id) REFERENCES request_activity_logs(id) ON DELETE CASCADE,
        CONSTRAINT fk_notification_reads_users FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
END
GO
