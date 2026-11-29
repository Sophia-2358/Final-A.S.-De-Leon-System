-- =============================================================
-- A.S. De Leon Glass and Aluminum Fabrication
-- Full database setup – run this once to create all tables.
-- =============================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

CREATE DATABASE IF NOT EXISTS asdeleon
    DEFAULT CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE asdeleon;

-- -------------------------------------------------------------
-- USERS
-- role: 'owner' | 'employee' | 'customer'
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id                  INT(11)       NOT NULL AUTO_INCREMENT,
    role                ENUM('owner','employee','customer') NOT NULL,
    full_name           VARCHAR(50)   NOT NULL,
    username            VARCHAR(30)   DEFAULT NULL,
    employee_code       VARCHAR(20)   DEFAULT NULL,
    position            VARCHAR(50)   DEFAULT NULL,
    email               VARCHAR(100)  DEFAULT NULL,
    password_hash       VARCHAR(255)  NOT NULL,
    pin_hash            VARCHAR(255)  DEFAULT NULL,
    status              ENUM('active','suspended') NOT NULL DEFAULT 'active',
    email_verified_at   DATETIME      DEFAULT NULL,
    verify_token_hash   CHAR(64)      DEFAULT NULL,
    verify_expires_at   DATETIME      DEFAULT NULL,
    failed_attempts     INT(11)       NOT NULL DEFAULT 0,
    locked_until        DATETIME      DEFAULT NULL,
    created_at          TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY username (username),
    UNIQUE KEY email (email),
    UNIQUE KEY employee_code (employee_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed: owner and two employees (passwords already hashed)
INSERT IGNORE INTO users (id, role, full_name, username, employee_code, position, email, password_hash, pin_hash, status, failed_attempts, created_at) VALUES
(1,  'employee', 'Jane Doe',       'jane.doe',       'ADL-0001', 'Fabricator', NULL, '$2y$10$6AeWoFL8qEj51L1rBAXLKe9WgrldAoWn1nlu2AGfjJ1Mi1n/gZHwO', '$2b$12$fXTbyjwltUdmvu7UyAcrcOXzuOekEcYm4EYZtWgX24O.nl3Vzdi16', 'active', 0, '2026-11-16 13:31:10'),
(2,  'employee', 'Juan Dela Cruz', 'juan.delacruz',  'ADL-0002', 'Fabricator', NULL, '$2b$10$9haqxBQaziv7AdxIEw3jDuetYJZyfEBseQQfvPQPO4gyUhSUPrc9K', NULL,                                                           'active', 0, '2026-11-16 13:31:27'),
(3,  'owner',    'Ian De Leon',    'owner',           NULL,       NULL,         NULL, '$2b$12$ZbLhCuYGScqeCuWQSQbPY.lpK8ZaGKiu3ce9L8mYL2kZGqbrkL9oK', NULL,                                                           'active', 1, '2026-11-17 01:26:13'),
(9,  'customer', 'Sophia Garcia',  NULL,              NULL,       NULL,         'sophiapola.avelinogarcia@gmail.com', '$2b$12$uaNVa27gs1GyUDJkuJvHhOgAUDkikg5pyX.ivFRtYflQScC23BTgm', NULL, 'active', 1, '2026-11-21 23:45:55');

ALTER TABLE users AUTO_INCREMENT = 10;

-- -------------------------------------------------------------
-- ATTENDANCE
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS attendance (
    id              INT(11)   NOT NULL AUTO_INCREMENT,
    user_id         INT(11)   NOT NULL,
    work_date       DATE      NOT NULL,
    time_in         DATETIME  NOT NULL,
    time_out        DATETIME  DEFAULT NULL,
    status          ENUM('on_time','late') NOT NULL,
    late_minutes    INT(11)   NOT NULL DEFAULT 0,
    created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY one_row_per_day (user_id, work_date),
    CONSTRAINT attendance_ibfk_1 FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- PROJECT ERRORS
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS project_errors (
    id              INT(11)       NOT NULL AUTO_INCREMENT,
    user_id         INT(11)       NOT NULL,
    error_date      DATE          NOT NULL,
    description     VARCHAR(255)  NOT NULL,
    amount          DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    created_at      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY user_id (user_id),
    CONSTRAINT project_errors_ibfk_1 FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- SETTINGS
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS settings (
    setting_key     VARCHAR(50) NOT NULL,
    setting_value   VARCHAR(50) NOT NULL,
    PRIMARY KEY (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO settings (setting_key, setting_value) VALUES
('absent_rate_per_day', '430.00'),
('break_minutes',       '60'),
('late_rate_per_hour',  '50.00'),
('work_start',          '08:00:00');

-- -------------------------------------------------------------
-- PAYROLL RECORDS
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS payroll_records (
    id                      INT(11)       NOT NULL AUTO_INCREMENT,
    employee_name           VARCHAR(150)  NOT NULL,
    position                VARCHAR(100)  NOT NULL,
    week_start              DATE          NOT NULL,
    week_end                DATE          NOT NULL,
    hours                   DECIMAL(8,1)  NOT NULL,
    rate                    DECIMAL(10,2) NOT NULL,
    late_deduction          DECIMAL(10,2) NOT NULL DEFAULT 0,
    absence_deduction       DECIMAL(10,2) NOT NULL DEFAULT 0,
    wrong_project_deduction DECIMAL(10,2) NOT NULL DEFAULT 0,
    gross                   DECIMAL(12,2) NOT NULL,
    deductions              DECIMAL(12,2) NOT NULL,
    net                     DECIMAL(12,2) NOT NULL,
    created_at              TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_payroll_employee_week (employee_name, week_start)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

COMMIT;
