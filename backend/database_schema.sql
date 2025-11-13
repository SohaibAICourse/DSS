-- OBIR Database Schema
-- SQL Server Database Tables
-- Database: OBIRDSS

USE OBIRDSS;
GO

-- Users table
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='users' AND xtype='U')
BEGIN
    CREATE TABLE users (
        id INT IDENTITY(1,1) PRIMARY KEY,
        username NVARCHAR(100) UNIQUE NOT NULL,
        password NVARCHAR(255) NOT NULL,
        full_name NVARCHAR(255),
        email NVARCHAR(255),
        is_active BIT DEFAULT 1,
        created_at DATETIME DEFAULT GETDATE(),
        updated_at DATETIME DEFAULT GETDATE()
    );
END
GO

-- Roles table
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='roles' AND xtype='U')
BEGIN
    CREATE TABLE roles (
        id INT IDENTITY(1,1) PRIMARY KEY,
        name NVARCHAR(100) UNIQUE NOT NULL,
        description NVARCHAR(500),
        permissions NVARCHAR(MAX),
        created_at DATETIME DEFAULT GETDATE(),
        updated_at DATETIME DEFAULT GETDATE()
    );
END
GO

-- User Roles junction table
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='user_roles' AND xtype='U')
BEGIN
    CREATE TABLE user_roles (
        id INT IDENTITY(1,1) PRIMARY KEY,
        user_id INT NOT NULL,
        role NVARCHAR(50) NOT NULL,
        created_at DATETIME DEFAULT GETDATE(),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
END
GO

-- Personal Details table
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='personal_details' AND xtype='U')
BEGIN
    CREATE TABLE personal_details (
        id INT IDENTITY(1,1) PRIMARY KEY,
        user_id INT,
        first_name NVARCHAR(100),
        last_name NVARCHAR(100),
        date_of_birth DATE,
        gender NVARCHAR(20),
        email NVARCHAR(255),
        phone NVARCHAR(50),
        address NVARCHAR(500),
        city NVARCHAR(100),
        state NVARCHAR(100),
        postal_code NVARCHAR(20),
        country NVARCHAR(100),
        emergency_contact_name NVARCHAR(255),
        emergency_contact_phone NVARCHAR(50),
        notes NVARCHAR(MAX),
        created_at DATETIME DEFAULT GETDATE(),
        updated_at DATETIME DEFAULT GETDATE(),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );
END
GO

-- Indicators table
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='indicators' AND xtype='U')
BEGIN
    CREATE TABLE indicators (
        id INT IDENTITY(1,1) PRIMARY KEY,
        name NVARCHAR(255) NOT NULL,
        description NVARCHAR(MAX),
        category NVARCHAR(100),
        is_active BIT DEFAULT 1,
        created_at DATETIME DEFAULT GETDATE(),
        updated_at DATETIME DEFAULT GETDATE()
    );
END
GO

-- Life Stages table
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='life_stages' AND xtype='U')
BEGIN
    CREATE TABLE life_stages (
        id INT IDENTITY(1,1) PRIMARY KEY,
        name NVARCHAR(255) NOT NULL,
        description NVARCHAR(MAX),
        sequence_order INT,
        is_active BIT DEFAULT 1,
        created_at DATETIME DEFAULT GETDATE(),
        updated_at DATETIME DEFAULT GETDATE()
    );
END
GO

-- Attribution Forms table
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='attribution_forms' AND xtype='U')
BEGIN
    CREATE TABLE attribution_forms (
        id INT IDENTITY(1,1) PRIMARY KEY,
        name NVARCHAR(255) NOT NULL,
        description NVARCHAR(MAX),
        is_active BIT DEFAULT 1,
        created_at DATETIME DEFAULT GETDATE(),
        updated_at DATETIME DEFAULT GETDATE()
    );
END
GO

-- Insert default users
IF NOT EXISTS (SELECT * FROM users WHERE username = 'admin')
BEGIN
    INSERT INTO users (username, password, full_name, email, is_active)
    VALUES ('admin', 'admin', 'System Administrator', 'admin@obir.local', 1);
    
    DECLARE @admin_id INT = SCOPE_IDENTITY();
    
    INSERT INTO user_roles (user_id, role)
    VALUES (@admin_id, 'admin');
END
GO

IF NOT EXISTS (SELECT * FROM users WHERE username = 'client')
BEGIN
    INSERT INTO users (username, password, full_name, email, is_active)
    VALUES ('client', 'client', 'Test Client', 'client@obir.local', 1);
    
    DECLARE @client_id INT = SCOPE_IDENTITY();
    
    INSERT INTO user_roles (user_id, role)
    VALUES (@client_id, 'client');
END
GO

-- Insert default roles
IF NOT EXISTS (SELECT * FROM roles WHERE name = 'admin')
BEGIN
    INSERT INTO roles (name, description, permissions)
    VALUES ('admin', 'Administrator with full access', 'all');
END
GO

IF NOT EXISTS (SELECT * FROM roles WHERE name = 'client')
BEGIN
    INSERT INTO roles (name, description, permissions)
    VALUES ('client', 'Client user with limited access', 'read,write_own');
END
GO

PRINT 'Database schema created successfully!';

