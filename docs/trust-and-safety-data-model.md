# UnionLinkWare Trust & Safety Data Model

**Status:** Architecture proposal only — not an executable migration.  
**Scope:** Company reviews, content reports, platform moderation, user enforcement, appeals, evidence handling, and employer-owned listing approval.

## 1. Authority boundaries

UnionLinkWare must keep three responsibilities separate:

1. **Employer HR / authorized listing owners** review, approve, publish, correct, and maintain their own organization's job postings, company details, and employer-funded benefit claims. ULW does not fact-check or approve those business claims on the employer's behalf.
2. **ULW platform moderators** handle reports about violations of ULW platform rules, such as harassment, discrimination, threats, vulgar or abusive content, impersonation, fraud, spam, or other prohibited conduct. They may restrict or remove content under the published policy.
3. **Organization roles** (owner, admin, manager, employer, etc.) do not automatically grant ULW-wide moderation powers. Platform staff authorization must be separate from organization membership.

Employer HR approval is a company workflow, not ULW moderation. A good-faith negative review is not automatically a policy violation and must not be removed merely because an employer disputes it.

## 2. Proposed records

Names below are logical design names, not finalized SQL identifiers.

| Record | Purpose | Important fields / controls |
|---|---|---|
| Company review | User's first-hand company experience | organization_id, author_user_id, rating, body, status, created_at, updated_at; immutable author/org identity; edit window and rate limits |
| Content report | User report about a review, listing, profile, message, or other supported content | reporter_user_id, target_type, target_id, reason_code, details, status, created_at, assigned_moderator_id |
| Moderation action | Append-only record of a moderator decision | moderator_user_id, target, action, policy_basis, reason, prior_state, resulting_state, created_at |
| User enforcement | Warning, feature restriction, suspension, or ban | subject_user_id, enforcement_type, reason, starts_at, ends_at, issued_by, status |
| Moderation appeal | User request to challenge an enforcement or moderation decision | appellant_user_id, action_id, statement, status, reviewer_user_id, decision, decided_at |
| Moderation evidence | Private evidence attached to a report/case | report_id, private_storage_key, uploader_user_id, content_hash, media_type, byte_size, created_at, retention_until |
| HR listing review | Employer-side approval and attestation for a company-owned listing | organization_id, listing_id, reviewer_user_id, review_status, reviewed_at, confirmed_at, official_source_url, attestation_version |

Use foreign keys and composite organization-scoping constraints wherever practical. Avoid storing unnecessary personal information in report details or evidence metadata.

## 3. Review and report lifecycle

- Authenticated users submit reviews about organizations based on their own experiences.
- A review can be pending, published, hidden, or removed. The final state transitions and whether pre-moderation is required must be policy decisions before implementation.
- Users can report reviews and other supported content using structured reasons, including misleading/inaccurate information, discrimination/harassment, vulgar or abusive content, fraud/impersonation, threats, or unsafe conduct.
- Reports are private to the reporter for status visibility and to authorized platform moderators for case handling. A reported user or employer does not receive the reporter's private account details by default.
- A report is an allegation, not a finding. Moderators record the policy basis and decision. Where appropriate, preserve the content and relevant context before hiding or removing it.
- Employers may submit a response or dispute, but may not directly edit, suppress, or delete user reviews.
- Provide an appeal route for eligible moderation/enforcement decisions, with reviewer separation where staffing allows.

## 4. Platform staff authorization

Do not reuse `organization_memberships.role` for platform-wide moderation. Create a separate trusted authorization source, for example a platform staff assignment table managed only by a trusted administrative process.

- No client may insert or update its own platform staff assignment.
- Never trust user-editable profile metadata or a client-supplied role claim for moderator access.
- Moderator queries and actions must be checked server-side and again by database policies/RPC authorization.
- Separate ordinary moderator, senior reviewer, and platform security administrator capabilities if operationally needed.
- Every privileged action must record the authenticated actor, action, target, reason, and timestamp.

## 5. RLS and service boundaries

- Enable RLS on every new table before exposing it to Supabase client roles.
- Reviews: users may create and manage only their own permitted review fields; public reads should expose only published, non-private review content.
- Reports: reporters can read a minimal status view for their own reports; they cannot enumerate reports or assign moderators. Only platform staff can read full case details and change case state.
- Moderation actions: append-only; no client update/delete. Writes occur through a trusted server-side operation after platform staff authorization.
- Enforcement: users may read a minimal view of their own active restrictions; only trusted platform workflows may create, change, or end enforcement.
- Appeals: the appellant can create an appeal and read a limited status; only authorized reviewers can decide it.
- Evidence: private storage bucket, no public URLs, short-lived signed access only after case-level authorization, strict size/MIME limits, malware scanning where available, and retention/deletion controls.
- Do not expose internal moderator notes, reporter identity, private evidence, or enforcement intelligence to employers or ordinary organization administrators.

## 6. Employer-owned listing approval

Company job listings and employer-funded benefits must carry an organization scope and an HR-owned approval record. The employer's designated HR/listing manager controls its own approval state and accuracy attestations.

Suggested listing metadata:
- employer organization and listing ID;
- HR reviewer membership/user ID;
- employer-side status and timestamp;
- last accuracy confirmation timestamp;
- official benefit/program URL or HR contact;
- a version/hash of the terms reviewed.

ULW may label a listing as employer-submitted or employer-confirmed and may act on reports of platform-rule violations. ULW must not present employer HR approval as ULW verification, endorsement, or guarantee. For tuition reimbursement and other education benefits, the employer funds and administers the benefit; ULW is only a discovery/advertising platform.

## 7. Legal requests, retention, and evidence

- Publish clear retention periods and legal-hold procedures before collecting report evidence.
- Preserve or disclose records only when required or permitted by applicable law and valid legal process, consistent with the Privacy Policy and applicable notice requirements.
- Do not claim that every submission will be used in court or is automatically admissible.
- Log evidence access, exports, legal holds, and disclosures. Limit access to authorized personnel and retain only what is necessary.
- Obtain legal review of Terms, Privacy Policy, review rules, enforcement/appeal rules, retention schedule, and legal-process procedures before launch.

## 8. Abuse resistance and operational safeguards

- Rate-limit reviews and reports; detect duplicate, coordinated, retaliatory, and automated activity without automatically treating criticism as abuse.
- Prevent users from reporting the same target repeatedly to overwhelm the queue.
- Keep moderation decisions explainable, consistently categorized, and auditable.
- Support warnings, content removal, feature restrictions, temporary suspension, and permanent bans with proportionality and appeal handling.
- Do not promise that every report will result in removal or that every ban is permanent; decisions depend on evidence, severity, policy, and appeal.
- Make accessibility, privacy, youth safety, and data minimization part of acceptance criteria.

## 9. Implementation gates

This proposal must not be converted into a production migration until all of the following are complete:

1. Full review of migrations 001–009, including policies, grants, triggers, functions, and dependency order.
2. Reconciliation against the actual live Supabase schema and existing data.
3. A verified backup and recovery plan for the production project.
4. A separate non-production Supabase project for migration and RLS tests.
5. Threat-model review of platform staff authorization, evidence storage, appeal separation, and abuse cases.
6. Automated tests for cross-organization access, untrusted role claims, reporter privacy, moderator authorization, append-only audit records, and employer-vs-ULW authority boundaries.
7. Legal review of user reviews, moderation, enforcement, evidence retention, and legal requests.

**No production database changes are authorized by this document.**