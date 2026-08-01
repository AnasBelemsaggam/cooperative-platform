IF DB_ID(N'cooperative') IS NULL
BEGIN
    CREATE DATABASE cooperative;
END
GO

USE cooperative;
GO

CREATE TABLE roles (
    id INT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(80) NOT NULL UNIQUE,
    created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

CREATE TABLE users (
    id INT IDENTITY(1,1) PRIMARY KEY,
    role_id INT NOT NULL,
    full_name NVARCHAR(160) NOT NULL,
    email NVARCHAR(180) NOT NULL UNIQUE,
    phone NVARCHAR(40) NULL,
    password_hash NVARCHAR(255) NOT NULL,
    status NVARCHAR(30) NOT NULL DEFAULT N'active',
    created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    updated_at DATETIME2 NULL,
    CONSTRAINT fk_users_roles FOREIGN KEY (role_id) REFERENCES roles(id)
);
GO

CREATE TABLE regions (
    id INT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(120) NOT NULL UNIQUE
);
GO

CREATE TABLE provinces (
    id INT IDENTITY(1,1) PRIMARY KEY,
    region_id INT NOT NULL,
    name NVARCHAR(120) NOT NULL,
    CONSTRAINT fk_provinces_regions FOREIGN KEY (region_id) REFERENCES regions(id)
);
GO

CREATE TABLE categories (
    id INT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(140) NOT NULL UNIQUE,
    description NVARCHAR(500) NULL
);
GO

CREATE TABLE cooperatives (
    id INT IDENTITY(1,1) PRIMARY KEY,
    category_id INT NULL,
    province_id INT NULL,
    name NVARCHAR(220) NOT NULL,
    legal_status NVARCHAR(80) NOT NULL DEFAULT N'draft',
    address NVARCHAR(500) NULL,
    founded_at DATE NULL,
    members_count INT NULL,
    women_rate DECIMAL(5,2) NULL,
    description NVARCHAR(MAX) NULL,
    created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    updated_at DATETIME2 NULL,
    CONSTRAINT fk_cooperatives_categories FOREIGN KEY (category_id) REFERENCES categories(id),
    CONSTRAINT fk_cooperatives_provinces FOREIGN KEY (province_id) REFERENCES provinces(id)
);
GO

CREATE TABLE cooperative_requests (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NULL,
    cooperative_id INT NULL,
    request_type NVARCHAR(80) NOT NULL,
    status NVARCHAR(40) NOT NULL DEFAULT N'draft',
    payload NVARCHAR(MAX) NULL,
    submitted_at DATETIME2 NULL,
    reviewed_at DATETIME2 NULL,
    created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    updated_at DATETIME2 NULL,
    CONSTRAINT fk_requests_users FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_requests_cooperatives FOREIGN KEY (cooperative_id) REFERENCES cooperatives(id)
);
GO

CREATE TABLE request_documents (
    id INT IDENTITY(1,1) PRIMARY KEY,
    request_id INT NOT NULL,
    document_type NVARCHAR(120) NOT NULL,
    file_path NVARCHAR(500) NOT NULL,
    status NVARCHAR(40) NOT NULL DEFAULT N'uploaded',
    uploaded_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT fk_documents_requests FOREIGN KEY (request_id) REFERENCES cooperative_requests(id)
);
GO

CREATE TABLE exhibitions (
    id INT IDENTITY(1,1) PRIMARY KEY,
    slug NVARCHAR(180) NOT NULL UNIQUE,
    title NVARCHAR(220) NOT NULL,
    location NVARCHAR(160) NOT NULL,
    region NVARCHAR(160) NOT NULL,
    period NVARCHAR(120) NOT NULL,
    category NVARCHAR(140) NOT NULL,
    summary NVARCHAR(700) NOT NULL,
    audience NVARCHAR(700) NULL,
    status NVARCHAR(40) NOT NULL DEFAULT N'planned',
    stand_applications_close_at DATE NULL,
    is_featured BIT NOT NULL DEFAULT 0,
    created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    updated_at DATETIME2 NULL
);
GO

CREATE TABLE exhibition_applications (
    id INT IDENTITY(1,1) PRIMARY KEY,
    exhibition_id INT NOT NULL,
    cooperative_name NVARCHAR(220) NOT NULL,
    contact_name NVARCHAR(160) NOT NULL,
    phone NVARCHAR(40) NOT NULL,
    email NVARCHAR(180) NULL,
    products NVARCHAR(700) NULL,
    message NVARCHAR(1000) NULL,
    reference NVARCHAR(40) NOT NULL UNIQUE,
    status NVARCHAR(40) NOT NULL DEFAULT N'received',
    created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT fk_exhibition_applications_exhibitions FOREIGN KEY (exhibition_id) REFERENCES exhibitions(id)
);
GO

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
GO

CREATE TABLE contact_messages (
    id INT IDENTITY(1,1) PRIMARY KEY,
    full_name NVARCHAR(160) NOT NULL,
    email NVARCHAR(180) NULL,
    phone NVARCHAR(40) NULL,
    subject NVARCHAR(180) NOT NULL,
    message NVARCHAR(MAX) NOT NULL,
    status NVARCHAR(40) NOT NULL DEFAULT N'new',
    created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
GO
