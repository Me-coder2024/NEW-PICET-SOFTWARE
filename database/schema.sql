-- =============================================================
-- PiCET 2027 - Conference Registration Database Schema (MySQL 8+)
-- Run:  mysql -u root -p < database/schema.sql
-- =============================================================

CREATE DATABASE IF NOT EXISTS picet2027
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE picet2027;

-- -------------------------------------------------------------
-- registrations
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS registrations (
  id              INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  paper_id        VARCHAR(50)   NOT NULL,
  paper_title     VARCHAR(300)  NOT NULL,
  track           ENUM(
                    'Artificial Intelligence and Machine Learning',
                    'Networking, Cybersecurity and Cognitive Intelligence',
                    'Quantum Technologies',
                    'Emerging Frontiers and Interdisciplinary Applications'
                  ) NOT NULL,
  abstract        TEXT          NOT NULL,
  category        ENUM(
                    'Student (B.Tech, M.Tech, PhD)',
                    'Academician (National)',
                    'Industry (Professionals)',
                    'Foreign Student (From outside India)',
                    'Academician (International)'
                  ) NOT NULL,
  id_drive_link   VARCHAR(500)  NULL,
  transaction_id  VARCHAR(100)  NOT NULL,
  confirmed       TINYINT(1)    NOT NULL DEFAULT 0,
  created_at      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT uq_registrations_paper_id       UNIQUE (paper_id),
  CONSTRAINT uq_registrations_transaction_id UNIQUE (transaction_id),
  CONSTRAINT chk_registrations_confirmed     CHECK (confirmed = 1)
) ENGINE = InnoDB;

-- -------------------------------------------------------------
-- authors
-- position 0 = submitting (corresponding) author, 1..4 = co-authors (max 4)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS authors (
  id               INT UNSIGNED     NOT NULL AUTO_INCREMENT,
  registration_id  INT UNSIGNED     NOT NULL,
  first_name       VARCHAR(100)     NOT NULL,
  last_name        VARCHAR(100)     NOT NULL,
  email            VARCHAR(254)     NOT NULL,
  orcid            CHAR(19)         NULL,
  is_submitting    TINYINT(1)       NOT NULL DEFAULT 0,
  position         SMALLINT UNSIGNED NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT uq_authors_registration_email UNIQUE (registration_id, email),
  CONSTRAINT chk_authors_position          CHECK (position <= 4),
  CONSTRAINT fk_authors_registration
    FOREIGN KEY (registration_id) REFERENCES registrations (id)
    ON DELETE CASCADE
) ENGINE = InnoDB;

-- -------------------------------------------------------------
-- files
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS files (
  id               INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  registration_id  INT UNSIGNED  NOT NULL,
  file_type        ENUM('id_proof', 'paper_docx', 'paper_pdf', 'copyright_form', 'payment_proof') NOT NULL,
  original_name    VARCHAR(255)  NOT NULL,
  stored_path      VARCHAR(500)  NOT NULL,
  mime_type        VARCHAR(150)  NOT NULL,
  size_bytes       INT UNSIGNED  NOT NULL,
  uploaded_at      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT uq_files_registration_type UNIQUE (registration_id, file_type),
  CONSTRAINT fk_files_registration
    FOREIGN KEY (registration_id) REFERENCES registrations (id)
    ON DELETE CASCADE
) ENGINE = InnoDB;

-- -------------------------------------------------------------
-- Optional: dedicated application user (edit the password!)
-- -------------------------------------------------------------
-- CREATE USER IF NOT EXISTS 'picet_app'@'localhost' IDENTIFIED BY 'change_me';
-- GRANT SELECT, INSERT, UPDATE, DELETE ON picet2027.* TO 'picet_app'@'localhost';
-- FLUSH PRIVILEGES;
