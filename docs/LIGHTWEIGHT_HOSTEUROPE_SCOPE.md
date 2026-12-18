# Lightweight RunYourEvent — approved direction
2026-12-03. Supersedes hosting and language assumptions in CORPORATE_FIRST_SCOPE.md. No production cutover authorised by this document alone.
## Architecture
English default, German secondary. Next.js standalone Node.js runtime on existing HostEurope cPanel hosting; MariaDB, SMTP and cron. No runtime Supabase/Firebase dependency in target release. Confirm actual package resources, DB version, SSH deployment, restart and HTTPS routing before cutover. No additional paid infrastructure without approval.
## Product
Corporate enquiries, club project proposals, qualification, written quotes, booking, employee invitations, attendance verification, aggregate impact reports, invoices and certificates. Sponsorship secondary. Suspend active marketplace recruitment, automated matching, leaderboard and reward programmes; archive legacy event planning and preserve source/history. AI planning internal only as needed. Pilot Cologne/Bonn/Siegburg; do not constrain international positioning.
## Delivery stages
1. English-first bilingual marketing and inquiry flows. Separate public lead capture from authenticated operations. No claims of availability or successful delivery without evidence.
2. Minimal relational data model: organizations, contacts, projects, enquiries, quotes/bookings, participants, attendance, invoices, certificates, sponsorships, audit events. Enforce tenant and role boundaries, transactional state changes, unique invoice references and idempotency. Collect minimal personal data. Use established secure auth/session library, hashed expiring invitation tokens and rate limits; do not recreate password crypto.
3. Replace Supabase calls with server-only parameterized MariaDB access, SMTP and cron. Test synthetic journeys and authorization boundaries before real data.
4. Selectively import only required historical records from authorized export. Reconcile counts and identifiers, existing financial obligations and consent. Archive full historical backup securely if accessible; no destructive changes or decommission until verified. Source project iemibyzizrvoxdxskfsx currently inaccessible to connected account; do not assume empty.
5. Deploy isolated HostEurope staging, test restart, resource use, TLS, forms, emails and billing; then cut over with rollback. Preserve existing hosting and DNS until acceptance.
## Acceptance
No Supabase runtime dependency; EN/DE consistency; secure tenant isolation; working enquiry-to-report flow; verified backup/restore and migration reconciliation or explicitly documented outstanding legacy records; successful production tests. Avoid new feature development before paid pilots. 
