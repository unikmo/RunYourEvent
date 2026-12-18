CREATE TABLE IF NOT EXISTS operator_sessions (
 token_hash CHAR(64) PRIMARY KEY,
 expires_at DATETIME NOT NULL,
 revoked_at DATETIME NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS change_records (
 id CHAR(36) PRIMARY KEY,
 booking_id CHAR(36) NOT NULL,
 kind ENUM('cancel','attendance_correction','report_correction','invoice_correction','certificate_correction') NOT NULL,
 reason TEXT NOT NULL,
 evidence_ref VARCHAR(250) NOT NULL,
 before_json LONGTEXT NOT NULL,
 after_json LONGTEXT NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (booking_id) REFERENCES bookings(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS notification_queue (
 id CHAR(36) PRIMARY KEY,
 enquiry_id CHAR(36) NOT NULL UNIQUE,
 state ENUM('pending','sending','sent','review') NOT NULL DEFAULT 'pending',
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 FOREIGN KEY (enquiry_id) REFERENCES enquiries(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
