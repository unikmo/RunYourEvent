-- Additive directory foundation; apply only to isolated staging after review.
CREATE TABLE IF NOT EXISTS directory_clubs (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 source_namespace VARCHAR(80) NOT NULL,
 source_id VARCHAR(191) NOT NULL,
 name VARCHAR(300) NOT NULL,
 bundesland CHAR(2) NOT NULL,
 city VARCHAR(180) NOT NULL,
 postal_code VARCHAR(12) NULL,
 website VARCHAR(1000) NULL,
 source_url VARCHAR(1000) NOT NULL,
 source_checked_on DATE NULL,
 UNIQUE KEY source_identity(source_namespace,source_id),
 KEY location_lookup(bundesland,city),
 KEY name_lookup(name(120))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS directory_sports (
 club_id BIGINT UNSIGNED NOT NULL,
 sport VARCHAR(180) NOT NULL,
 PRIMARY KEY(club_id,sport),
 KEY sport_lookup(sport,club_id),
 FOREIGN KEY(club_id) REFERENCES directory_clubs(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS directory_claims (
 id CHAR(36) PRIMARY KEY,
 club_id BIGINT UNSIGNED NOT NULL,
 claimant_name VARCHAR(150) NOT NULL,
 claimant_email VARCHAR(254) NOT NULL,
 claimant_role VARCHAR(150) NOT NULL,
 register_court VARCHAR(180) NOT NULL,
 register_number VARCHAR(80) NOT NULL,
 document_ref VARCHAR(250) NULL,
 document_sha256 CHAR(64) NULL,
 email_verified_at DATETIME NULL,
 document_match ENUM('pending','match','mismatch','unreadable') NOT NULL DEFAULT 'pending',
 authority_verified_at DATETIME NULL,
 authority_evidence_ref VARCHAR(250) NULL,
 state ENUM('pending','review','approved','rejected','withdrawn') NOT NULL DEFAULT 'pending',
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(club_id) REFERENCES directory_clubs(id),
 KEY claim_queue(state,created_at),
 UNIQUE KEY claim_club_pair(id,club_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS directory_owners (
 club_id BIGINT UNSIGNED PRIMARY KEY,
 claim_id CHAR(36) NOT NULL UNIQUE,
 verified_at DATETIME NOT NULL,
 revoked_at DATETIME NULL,
 FOREIGN KEY(claim_id,club_id) REFERENCES directory_claims(id,club_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
-- No public contact or document storage; owner activation requires a transactional
-- service verifying evidence, email, authority and claim conflicts. No public grants here.
