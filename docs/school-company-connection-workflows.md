# ULW School & Company Connection Workflows

**Status:** Backend and security design. Not executable SQL. No live requests, approvals, or production database changes.

## 1. Product rules

- Schools, counselors, volunteers, and students use ULW free of charge.
- These community memberships do not consume a company's paid employee seats.
- A school can connect with many companies; a company can connect with many schools.
- Each school-company pair is an independent relationship with its own approval, permissions, resource grants, status, and audit history.
- A school request is not an employee membership, does not grant access to company internal workspaces, and does not consume a company license.
- A company connection is approved only by an authorized representative of that company. School staff cannot approve on the company's behalf.

## 2. Organization classification prerequisite

The existing organization context code loads active organization memberships and organization names, but it does not currently establish a trusted organization type for school-versus-company authorization. The existing organization profile migration adds `business_type`, but that field is descriptive profile data and must not be treated as a verified organization classification or authorization claim.

Before connection workflows are enabled:
- Add a controlled organization category/type (for example, school, company, community_organization, workforce_partner) with a trusted verification status.
- Define who can submit verification evidence and who can approve it.
- Keep the verified type distinct from user-editable organization descriptions and business_type text.
- Require active membership and role permissions within the relevant organization for each action.
- Define how multi-purpose organizations are classified and whether they may participate as both a school and an employer.

## 3. Logical data model

Names are conceptual, not final SQL identifiers.

### organization_connection_requests
- id
- requesting_organization_id (school/community partner)
- target_organization_id (company)
- requested_by_user_id
- requested_scope (allowlisted structured scope, not arbitrary SQL/table access)
- purpose_message
- status: pending, approved, declined, withdrawn, expired
- decided_by_user_id, decided_at, decision_note
- expires_at, created_at, updated_at

A pending request grants no access. The requester can withdraw its own pending request. Only authorized members of the target company can approve or decline. The requester cannot decide its own request.

### organization_connections
- id
- school_organization_id
- company_organization_id
- status: active, revoked, expired
- approved_by_user_id, approved_at
- revoked_by_user_id, revoked_at, revocation_reason
- scope_version, created_at, updated_at

Enforce unique active relationship for each school/company pair, while retaining historical connection rows. One school can have multiple active company relationships and one company can have multiple active school relationships.

### connection_resource_grants
- id, connection_id
- resource_type (strict allowlist, e.g. published_job, career_pathway, designated_resource, event)
- resource_id
- permission (read only for initial release)
- granted_by_user_id, granted_at, revoked_at

A grant must be tied to an active connection and a resource owned by the connected company. Do not store arbitrary table names, column names, SQL filters, or client-defined access expressions.

### student_opportunity_consents
- id, student_user_id, school_organization_id, company_organization_id
- opportunity_id, consent_scope, consent_text_version
- granted_at, expires_at, withdrawn_at
- guardian_consent_status/reference where legally required
- created_at

Consent is specific to the student, destination company, opportunity, and categories of information shared. A school-company connection alone is not student consent. Do not create consent on behalf of a student merely because a school user has a membership.

### organization_connection_audit
Append-only event record for request, approval, decline, scope change, grant, revoke, expiry, and student referral events. Record actor, organization context, target, timestamp, and safe metadata. Restrict reads to authorized parties and do not expose private student data in generic audit metadata.

## 4. Permission model

### School side
- A school owner/admin or explicitly delegated partnership coordinator may send, withdraw, and view requests for that school.
- Other authorized school counselors may view active connection information only when granted by the school and within their role scope.
- Students do not automatically inherit counselor access or school-wide visibility into their profile.
- Volunteers receive only specifically assigned, minimum-necessary community permissions; no default access to student profiles or referrals.

### Company side
- Company owner/admin or explicitly delegated partnership approver may approve, decline, or revoke school connections.
- Designated HR/recruitment users may publish and maintain job opportunity information.
- Designated resource managers may grant specific approved resources to an active connection.
- A company employee role alone does not imply authority to approve partnerships or share resources.
- Billing permissions and employee seat management are independent of partnership permissions.

### Platform side
- ULW verifies organization identity/category according to a published process and moderates platform abuse.
- ULW does not approve the employer's job claims, education benefits, or HR listing accuracy. Employer HR owns those decisions.
- Platform moderation does not create an entitlement to read private school or company records.

## 5. Access rules

The connected school can read only:
- published job listings explicitly shared with that connection;
- career pathway information explicitly shared;
- company resources explicitly granted and marked shareable with that connection;
- events and opportunity details explicitly designated for partner access.

The connected school cannot read:
- employee directories or private employee profiles;
- payroll, financial transactions, expenses, receipts, payment cards, or billing records;
- private HR, disciplinary, incident, or moderation records;
- internal company resources not granted to the connection;
- other schools' connection records;
- student applications or profiles without separate student consent and required guardian authorization.

Company users cannot read school student records merely because a connection exists. A student's information is shared only through a separate, consented referral/application workflow.

## 6. Workflow operations

### Request
1. Authenticate the user.
2. Confirm an active membership in a verified school organization and partnership-request permission.
3. Confirm target is a verified company organization.
4. Validate requested scope against an allowlist.
5. Prevent duplicate pending/active requests for the same pair.
6. Create a pending request and audit event.
7. Notify the company's authorized partnership approvers without exposing student information.

### Approve
1. Authenticate the company approver and verify active membership plus partnership-approval permission in the target company.
2. Lock the request and confirm it remains pending and unexpired.
3. Create or reactivate only the pair-specific connection according to historical policy.
4. Apply only the approved, explicit scope and initial grants.
5. Record approver and immutable audit event.
6. Notify the requesting school's authorized coordinators.

### Decline / withdraw / revoke
- Decline is available only to authorized company approvers.
- Withdrawal is available to the requesting school while pending.
- Revocation is available to authorized company approvers; define whether the school may also request termination.
- Revocation must block future resource reads immediately through RLS/server checks, not merely hide the connection in the UI.
- Retain audit history; do not delete prior requests or decisions.

### Student referral
1. Student reviews a specific opportunity and the exact information to be shared.
2. Capture student's affirmative, versioned consent; capture guardian consent when required.
3. Verify student eligibility and school authority for any school-assisted referral.
4. Share only minimum necessary fields with the specific company for the specific opportunity.
5. Record the referral and consent event.
6. Allow withdrawal where applicable and define effects on future access and already submitted applications.

## 7. Database and application security

- Enable RLS on all connection, grant, consent, and audit tables before exposing them to client roles.
- Prefer server actions/RPCs for request decisions and grant/revoke operations; re-check actor authorization inside the transaction.
- Do not trust organization IDs, role names, connection IDs, or user IDs submitted by the browser.
- Use composite foreign keys or equivalent constraints to ensure every connection references the correct school and company organization types.
- Prevent cross-tenant resource grants: resource ownership must match the connection's company organization.
- Use transaction locks and idempotency keys for approve/revoke operations.
- Never grant broad SELECT across organizations to make the UI convenient.
- Do not use a service-role key in client code. If trusted server service-role operations are used, keep the key server-only and perform explicit actor authorization first.
- Notifications must contain no student profile data or confidential resource details; link users to an authorized page.
- Audit records are append-only for client roles. Corrections are additional events, not rewrites.

## 8. UI implementation sequence

1. School Connection Center: search verified companies, view public company profile, draft request, view pending/approved/declined/revoked relationships.
2. Company Partnership Inbox: view pending requests, inspect school profile and requested scope, approve/decline, set initial share scope.
3. Connection Detail: manage per-school resource grants, view connection history, revoke.
4. Student Referral: opportunity-specific consent, student review, guardian workflow where required, minimum-field preview.
5. Shared Resources view: show only granted resources, with clear company source and last-updated date.

Until the backend exists, UI pages must be labeled design previews and must not imply that a request was sent, a connection approved, or student information shared.

## 9. Required tests

- School A can connect to Companies 1, 2, and 3 independently.
- Company 1 can connect to Schools A, B, and C independently.
- Approval for one pair grants no access to another pair.
- Pending, declined, withdrawn, expired, and revoked connections grant no resource access.
- Only a verified company approver can approve/decline/revoke.
- A school cannot approve its own request.
- Unverified organizations cannot initiate or approve connections.
- A school cannot read ungranted resources or private employee data.
- A company cannot read student profiles or school records through the connection.
- Resource grant cannot reference a resource belonging to another company.
- Revocation immediately blocks future reads even if a stale browser page remains open.
- Students' data is not shared without opportunity-specific consent and required guardian authorization.
- Free school/community users do not create company employee-seat allocations.
- All requests and decisions are organization-scoped, auditable, and safe under duplicate/concurrent submissions.

## 10. Release gates

Do not create or execute a production migration until migrations 001–009 are fully reviewed, the actual production schema is reconciled, a backup/recovery plan is verified, a separate non-production Supabase project is available, and RLS/integration tests pass. No production SQL was run for this design.