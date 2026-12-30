# Hire US Trust & Safety — Proposed Data Model

Status: DESIGN ONLY. This document is not an executable migration. Do not apply SQL or modify the production Supabase project based on this document.

## 1. Responsibility boundaries

- Employer organizations own the accuracy, review, approval, publication and maintenance of their own company profiles, job listings and employer-sponsored benefit claims. Their authorized HR users act within their own organization scope.
- UnionLinkWare operates platform-level community standards, report intake, moderation, account enforcement, appeals and legally required preservation/disclosure workflows.
- Employer HR roles must never imply or grant ULW platform-moderator privileges.
- A report is an allegation, not a finding. A negative review is not automatically a policy violation.

## 2. Proposed tables

### public.company_reviews
- id uuid primary key
- organization_id uuid references organizations(id)
- author_user_id uuid references profiles(id)
- rating smallint constrained to 1..5
- review_text text with a bounded length
- experience_category text from a controlled allowlist
- status text: published, hidden_pending_review, removed, author_deleted
- created_at, updated_at timestamptz
- optional employment_context text, only if needed and never displayed as a verified-work claim without a separate verification process

Initial rules:
- Authenticated users only; one review per author per company within a defined policy window, with edits tracked.
- Authors may edit or request removal of their own review, subject to evidence preservation and legal holds.
- No public display of author email, profile details or private employment information.
- Do not label a review "verified employee" unless a separately designed, privacy-preserving verification method exists.
- Do not suppress good-faith criticism simply because an employer disputes it.

### public.company_content_reports
- id uuid primary key
- reporter_user_id uuid references profiles(id)
- organization_id uuid references organizations(id), nullable only for non-company platform content
- target_type text allowlist: company_review, organization_profile, job_posting, employer_benefit, user_content
- target_id uuid or carefully validated text identifier matching target type
- reason_code text allowlist: inaccurate, misleading, discriminatory, harassment, vulgar_abusive, fraud_impersonation, privacy, unsafe, other
- reporter_statement text with a bounded length
- status text: received, triaged, assigned, resolved, dismissed, escalated
- created_at, updated_at timestamptz
- unique/rate-limit strategy to prevent duplicate report floods without preventing distinct good-faith reports

Reports are private. Reporters cannot see other users' reports or internal moderator notes.

### public.moderation_cases
- id uuid primary key
- report_id uuid references company_content_reports(id)
- assigned_moderator_id uuid references profiles(id)
- severity text allowlist
- status text: open, investigating, actioned, no_violation, appealed, closed
- internal_notes text, not visible to reporter or employer
- opened_at, updated_at, closed_at timestamptz

A case may later support multiple linked reports, but avoid adding flexible polymorphic links until a concrete need and safe constraints are defined.

### public.moderation_actions
- id uuid primary key
- case_id uuid references moderation_cases(id)
- moderator_user_id uuid references profiles(id)
- target_user_id uuid references profiles(id), nullable for content-only action
- target_type and target_id
- action_type text allowlist: no_action, content_hide, content_remove, content_restore, warning, review_restriction, temporary_suspension, permanent_ban
- reason_code text and decision_summary text
- starts_at, expires_at, created_at timestamptz
- reversal_of_action_id uuid nullable
- action must be append-only; reversal creates a new record rather than rewriting history

### public.platform_user_enforcement
- user_id uuid primary key references profiles(id)
- account_state text allowlist: active, restricted, suspended, banned
- restriction_reason_code text
- active_until timestamptz nullable
- updated_by uuid references profiles(id)
- updated_at timestamptz
- current_action_id uuid references moderation_actions(id)

This is a platform-level account state, not an organization membership status. It must be enforced in trusted server-side authorization and session-sensitive workflows. Do not assume RLS on organization tables alone blocks a banned user from every application route or API.

### public.moderation_appeals
- id uuid primary key
- action_id uuid references moderation_actions(id)
- appellant_user_id uuid references profiles(id)
- appeal_statement text with bounded length
- status text: submitted, reviewing, upheld, modified, overturned, closed
- reviewer_user_id uuid references profiles(id), distinct from original decision-maker where feasible
- decision_reason text
- created_at, decided_at timestamptz

### Optional private evidence metadata
If attachments are needed, use a private storage bucket and a metadata table with:
- evidence id, case id, uploader id, object path, MIME type, byte size, checksum, created_at
- retention_until, legal_hold flag, access classification
- never place evidence in a public bucket or expose object paths through public review queries
- validate file size, MIME type and content server-side; use short-lived signed URLs only after case-level authorization

## 3. Employer HR listing controls

Employer listing tables should separately record:
- created_by
- hr_reviewed_by
- hr_reviewed_at
- employer_publication_status
- last_confirmed_at
- terms_url or official employer contact
- benefit details and eligibility terms as employer-supplied content

Only authorized HR roles within the same organization may review and publish that organization's listing. ULW moderators may remove or restrict content for platform-rule violations, but should not certify the accuracy or merits of an employer's hiring incentives. A moderation removal must not silently rewrite employer-owned source data.

## 4. Permission model

Use a dedicated platform-moderator authorization source, separate from organization_memberships. Prefer a controlled platform_staff_roles table with:
- user_id
- role: moderator, senior_moderator, trust_safety_admin, legal_response
- active
- granted_by, granted_at, revoked_at
- scope and reason

Do not grant platform roles through public signup, organization invitation roles, employer HR roles, or a client-controlled profile field.

All privileged actions must run through trusted server-side functions after checking:
1. authenticated user and active account state;
2. active platform role and least-privilege scope;
3. case assignment or explicit elevated permission;
4. target/action validity and reason code;
5. required second-person approval for severe or permanent enforcement where policy requires it.

RLS should deny anonymous access and default to deny. Do not rely on hiding UI controls. Add explicit tests proving organization owners/admins cannot read global reports, evidence or platform staff records unless separately authorized.

## 5. Audit, evidence and legal process

- Keep a dedicated append-only platform moderation audit log; organization-scoped audit_events is not automatically a sufficient substitute for platform-wide moderation records.
- Record actor, action, target, case, reason code, timestamp, outcome, request/correlation id and minimal before/after state. Avoid copying entire review text, private messages or sensitive evidence into audit JSON.
- Restrict audit log read access to a separate role; prevent ordinary moderators from altering or deleting entries.
- Define documented retention periods for reports, reviews, evidence, appeals and enforcement records.
- Support a documented legal-hold process that pauses routine deletion for specifically scoped records.
- Preserve records only as permitted or required by applicable law and policy; disclose only in response to valid legal process or another lawful basis, with legal review.
- Do not promise that every user submission is admissible in court or will necessarily be disclosed. Admissibility and disclosure are determined by the applicable legal process.
- Record preservation and disclosure events in a restricted legal-response audit trail.

## 6. User protections and moderation standards

- Good-faith opinions and truthful negative experiences are allowed.
- Content can be acted on for policy violations such as threats, targeted harassment, discriminatory abuse, doxxing, privacy violations, impersonation, fraud or knowingly false factual claims.
- Provide clear reason codes and notice where safe and legally appropriate.
- Provide an appeal route, with a reviewer independent of the original decision where feasible.
- Apply proportionate enforcement: warning, content restriction/removal, temporary suspension and permanent ban based on severity, intent, repetition and risk.
- Permit urgent temporary hiding for credible safety/privacy threats, followed by prompt review.
- Protect against retaliatory or coordinated mass-reporting and employer attempts to silence criticism.
- Publish community standards, privacy notice, retention policy, enforcement policy and legal request policy before launch.

## 7. Required validation before implementation

1. Review all existing migrations 001–009 in sequence and compare them to the live schema.
2. Resolve the known malformed dollar-quote delimiters in the current development-branch migration 009 and inspect the full migration chain for further SQL and policy issues.
3. Confirm production backup/recovery plan before any production migration.
4. Create a separate non-production Supabase project for schema and RLS testing.
5. Write tests for user, employer HR, organization admin, moderator, senior moderator and banned-user personas.
6. Test cross-organization access, IDOR attempts, anonymous access, report flooding, evidence URL leakage, moderator privilege escalation, appeal separation and legal-hold retention.
7. Only after review, create a separately numbered migration with idempotent safeguards and a rollback/recovery plan.

## 8. Explicitly out of scope for this design document

- No SQL migration is included.
- No production database has been changed.
- No real reports, reviews, evidence or moderation actions are being stored.
- No account suspension or ban is active.
- No employer listing is approved or verified by ULW through this design.
