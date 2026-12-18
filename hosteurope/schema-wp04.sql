CREATE TABLE IF NOT EXISTS projects (
 id CHAR(36) PRIMARY KEY, club_enquiry_id CHAR(36) NOT NULL,
 title VARCHAR(200) NOT NULL, scope TEXT NOT NULL, venue VARCHAR(250) NOT NULL,
 project_date DATE NOT NULL, capacity SMALLINT UNSIGNED NOT NULL,
 safety_notes TEXT NOT NULL, state ENUM('available','reserved','closed') NOT NULL DEFAULT 'available',
 FOREIGN KEY (club_enquiry_id) REFERENCES enquiries(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS quotes (
 id CHAR(36) PRIMARY KEY, enquiry_id CHAR(36) NOT NULL, project_id CHAR(36) NOT NULL,
 team_size SMALLINT UNSIGNED NOT NULL, amount_cents INT UNSIGNED NOT NULL,
 terms TEXT NOT NULL, state ENUM('draft','issued','accepted','declined') NOT NULL DEFAULT 'draft',
 agreement_ref VARCHAR(250) NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (enquiry_id) REFERENCES enquiries(id), FOREIGN KEY (project_id) REFERENCES projects(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS bookings (
 id CHAR(36) PRIMARY KEY, quote_id CHAR(36) NOT NULL UNIQUE, project_id CHAR(36) NOT NULL UNIQUE,
 state ENUM('confirmed','completed','cancelled') NOT NULL DEFAULT 'confirmed',
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (quote_id) REFERENCES quotes(id), FOREIGN KEY (project_id) REFERENCES projects(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS participants (
 id CHAR(36) PRIMARY KEY, booking_id CHAR(36) NOT NULL, email VARCHAR(254) NOT NULL,
 name VARCHAR(150) NULL, token_hash CHAR(64) NOT NULL UNIQUE, expires_at DATETIME NOT NULL,
 state ENUM('invited','accepted','declined') NOT NULL DEFAULT 'invited',
 UNIQUE KEY booking_email (booking_id,email), FOREIGN KEY (booking_id) REFERENCES bookings(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS operations_audit (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, action VARCHAR(60) NOT NULL,
 object_id CHAR(36) NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
