CREATE TABLE operator_totp_state (
  id TINYINT PRIMARY KEY,
  last_counter BIGINT NOT NULL DEFAULT -1
);
INSERT INTO operator_totp_state(id,last_counter) VALUES (1,-1);
