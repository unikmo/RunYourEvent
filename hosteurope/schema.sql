CREATE TABLE IF NOT EXISTS enquiries (
 id CHAR(36) PRIMARY KEY,
 kind ENUM('corporate','club','sponsor') NOT NULL,
 language ENUM('en','de') NOT NULL,
 organization VARCHAR(200) NOT NULL,
 contact_name VARCHAR(150) NOT NULL,
 email VARCHAR(254) NOT NULL,
 region VARCHAR(150) NOT NULL,
 team_size SMALLINT UNSIGNED NULL,
 details TEXT NOT NULL,
 status ENUM('new','qualified','declined','converted') NOT NULL DEFAULT 'new',
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 INDEX enquiry_status (status,created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS rate_limits (
 bucket CHAR(64) PRIMARY KEY,
 window_start BIGINT NOT NULL,
 hits INT UNSIGNED NOT NULL
) ENGINE=InnoDB;
