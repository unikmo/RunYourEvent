-- Preserve explicit choice; existing enquiries remain NULL rather than inventing intent.
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS activity_choice ENUM('corporate_volunteering','corporate_event') NULL;
