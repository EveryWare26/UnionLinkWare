# ULW Company License Technical Design

**Status:** Technical architecture proposal only. Not executable SQL. No production database changes.

## 1. Design principles

- One organization-scoped entitlement pool is the source of truth for company seats.
- A seat allocation belongs to an organization membership, not to a global user account.
- A person may have a personal ULW account and memberships in multiple organizations; each organization manages and pays for its own seat entitlement.
- Company employee/operational memberships consume purchased company seats according to the package policy. Schools, counselors, volunteers, and students receive free, limited community access and do not consume company employee seats. Candidate-only access and public browsing also do not consume company seats. Their access is governed by explicit community permissions and approved company connections, not by a paid company seat.
- Package feature entitlements and seat quantity are separate dimensions.
- Purchased seat quantities and billing status are server/provider controlled, never client editable.
- Every allocation and release is auditable.

## 2. Suggested logical schema

Final names, types, indexes, and foreign keys must be reconciled against the live schema and the full migration chain.

### package_catalog
Versioned product catalog maintained by ULW platform billing administrators.
- id, package_key, version, display_name, description
- billing_interval, currency, base_price
- included_seats
- feature_entitlements (structured, validated server-side)
- active_from, active_until, is_sellable

Never let company users edit catalog price, included seats, or feature entitlements.

### organization_subscriptions
One or more subscription records per organization over time; define whether multiple concurrent subscriptions are permitted.
- id, organization_id
- package_catalog_id and immutable package version reference
- provider, provider_customer_id, provider_subscription_id
- status, current_period_start, current_period_end
- cancel_at_period_end, trial_end, grace_until
- created_at, updated_at

Provider status changes are applied only by verified, idempotent server webhook processing or trusted ULW billing operations.

### seat_entitlement_events
Append-only quantity ledger.
- id, organization_id, subscription_id
- event_type (included_grant, add_on_purchase, contract_adjustment, refund, cancellation_expiry, correction)
- quantity_delta (positive or negative)
- effective_at, expires_at
- source_provider_event_id / internal idempotency key
- actor/service identity, metadata, created_at

Do not edit old ledger rows to rewrite history. Corrections should be compensating events.

### membership_seat_allocations
Tracks current and historical seat assignments.
- id, organization_id, membership_id, user_id
- allocation_state (reserved, allocated, released)
- reserved_at, allocated_at, released_at
- allocation_reason, release_reason
- created_by, released_by, audit correlation ID

Enforce at most one active allocation per license-consuming membership and prevent an allocation from crossing organization boundaries. Prefer a composite FK or equivalent trigger/constraint tying membership_id to organization_id.

### organization_billing_permissions
Explicit company billing visibility and purchase authority.
- id, organization_id, membership_id
- can_view_license_usage
- can_view_billing_details
- can_manage_subscription
- effective dates, granted_by, revoked_at

A simpler permission model may be used if the existing authorization architecture supports granular permissions securely. Do not assume every manager or admin should see invoices or payment details.

### billing_provider_events
Verified provider webhook inbox.
- provider, provider_event_id (unique), event_type, received_at
- signature_verified, processing_status, processed_at
- safe provider payload reference or minimized payload
- failure_reason

Store only the minimum provider payload required for reconciliation; never store payment-card secrets.

## 3. Capacity calculation

Conceptual calculation:

Purchased capacity at time T =
- included seats valid for the active subscription period
- plus valid add-on seat grants
- plus/minus effective contract adjustments
- minus expired/revoked seat entitlements

Available capacity =
- purchased capacity
- minus active allocated seats
- minus valid reserved seats (if the company chooses invitation reservations)

A client must never submit or directly update a purchased, allocated, or available count. Counts are computed from trusted ledger and allocation state, or from a server-maintained aggregate that can be reconciled.

## 4. Atomic allocation workflow

All seat-consuming membership activation must call a trusted server/database operation.

1. Authenticate the actor and verify organization-scoped permission.
2. Lock the organization's entitlement/accounting row (or another serialization key) to prevent concurrent oversubscription.
3. Verify subscription state and effective purchased capacity.
4. Determine whether the target membership type consumes a seat.
5. Check for an existing active allocation and handle idempotent retries safely.
6. Create the allocation and activate/confirm the membership in the same transaction.
7. Write an audit event.
8. Commit only if all checks pass; otherwise roll back membership and allocation together.

The final-seat race must be tested with concurrent requests. A client-side count check is only a display aid, not enforcement.

## 5. Invitation policy

Recommended initial behavior: invitations do not consume a seat while pending, to avoid abandoned invitations reducing paid capacity. Optionally show pending invitations separately. When the invitee accepts, allocate a seat atomically before activating a seat-consuming membership.

If the business later chooses reservation behavior, reservations need an expiry, cancellation/revocation path, and transactional capacity check. A pending invitation must never reserve capacity indefinitely.

## 6. Hire and rehire integration

The candidate-hiring workflow must:
- verify the employer actor's hiring permission;
- verify the application and same-organization onboarding program;
- reject unexpected existing memberships or route them to a separately authorized rehire workflow;
- check available license capacity and create the seat allocation in the same transaction as membership activation, onboarding assignment, application status update, and audit event;
- roll back all changes if capacity is unavailable.

Do not silently reactivate an offboarded membership, change an existing student/employer/counselor/viewer role, or reset prior membership history. Rehire must explicitly confirm identity, organization, role, onboarding requirements, and seat availability.

## 7. Offboarding and seat release

A trusted offboarding operation should be the sole path that releases an allocated seat:
1. verify actor's offboarding authority;
2. disable organization membership and revoke company-scoped permissions;
3. revoke or queue revocation of company payment credentials with the external processor;
4. revoke organization-scoped sessions/tokens where supported;
5. apply company data retention/deletion rules while preserving employee-owned personal data;
6. release the seat allocation and append an audit event in the same transaction as database membership changes;
7. record external revocation work in a retryable outbox if the processor call cannot occur inside the database transaction.

Do not release a seat because a UI hides a user, an invitation is withdrawn, or a profile is deleted. Failed external card revocation must be visible as an operational exception and retried; database access must still be disabled immediately.

## 8. Usage dashboard permissions

Provide a safe organization-scoped usage summary:
- package name and subscription status;
- included seats, add-on seats, total effective capacity;
- allocated seats, pending invitations (separate), available seats;
- low-capacity warnings;
- list of seat-consuming memberships with name, company role, allocation date, and status, subject to directory privacy permissions.

Permission tiers:
- **License usage viewer:** counts and permitted seat roster only.
- **Billing viewer:** invoices, renewal details, payment-provider references and billing history, but no purchase/change authority.
- **Billing administrator:** billing viewer rights plus package changes, seat purchases, and subscription management.
- **Organization membership administrator:** may invite/offboard people, but does not automatically receive billing/payment permissions.

These can be granted to the same person, but must be independently controllable and audited. Do not expose full payment credentials.

## 9. Billing lifecycle and webhook handling

- Checkout is initiated server-side after checking billing permissions and presenting the provider's authoritative price.
- ULW never trusts a browser-supplied amount, price, package, or seat quantity.
- Verify provider webhook signatures against the raw request body.
- Insert each provider event into a unique inbox keyed by provider + event ID before processing.
- Make processing idempotent; retries must not double-grant seats.
- Handle out-of-order events using provider object versions/timestamps and retrieve authoritative provider state when needed.
- Grant add-on seats only after verified successful payment or contract authorization.
- Define renewal failure, grace, cancellation, refund, chargeback, and downgrade behavior before enabling billing.
- Keep provider calls outside database transactions; use an outbox/saga pattern for workflows spanning provider and database.

## 10. Free school and community access

Schools, counselors, volunteers, and students are free users of ULW. They do not purchase company subscriptions, do not consume a company's paid employee-seat pool, and must not be billed indirectly through a connected employer. Their access is limited to community/education functions and information that a connected company has explicitly made available to that school or partner.

### School-to-company connection lifecycle

1. An authenticated school organization sends a connection request to a company organization, identifying the school and the requested relationship/scope.
2. The company receives the request in its organization workspace. Only an authorized company representative can approve, decline, or revoke the connection.
3. Approval creates a scoped organization-to-organization relationship with explicit permissions, status, approver, timestamps, and audit history.
4. Connected school personnel can view only company information explicitly shared for the connection, such as published/available positions, approved career pathways, designated company resources, and employer-provided program information.
5. Authorized school personnel may facilitate a student's expression of interest or referral to an opportunity only with the student's informed consent and any required parent/guardian consent. Share only the minimum information needed for that opportunity.
6. Companies can revoke a connection. Revocation immediately blocks future access to connection-scoped information and is audited. Existing lawful records are handled under the applicable retention policy.

### Community access permissions and boundaries

- Free school/community memberships are a distinct access class, not a paid employee seat with a zero price.
- A school connection does not create a company membership and does not grant company employee permissions.
- Schools must not see employee directories, employee private details, payroll/financial transactions, company payment cards, internal HR case records, confidential company resources, or other non-shared information.
- Company HR remains responsible for reviewing and approving its own job listings and benefit claims. ULW does not approve employer claims; ULW moderation is limited to platform-rule violations and reports.
- A student profile or application is private by default. School affiliation alone does not authorize a counselor or school administrator to view or transmit a student's personal data.
- Use organization-scoped RLS and server-side authorization for every connection and shared resource. Do not rely on hidden UI elements.
- Support connection request, pending, approved, declined, revoked, and expired states, with duplicate-request handling and audit events.

### Suggested logical records

- `organization_connection_requests`: requesting_school_org_id, target_company_org_id, requested_scope, message, status, requested_by, reviewed_by, reviewed_at, expires_at.
- `organization_connections`: school_org_id, company_org_id, status, approved_by, approved_at, revoked_by, revoked_at, scope/version, created_at.
- `connection_resource_grants`: connection_id, resource_type, resource_id, permission, granted_by, revoked_at. Only explicitly shared resources are accessible.
- `student_opportunity_consents`: student_user_id, school_org_id, company_org_id, opportunity_id, consent_scope, consent_version, granted_at, expires_at, withdrawn_at, guardian_consent reference where required.

The final schema must avoid broad cross-organization joins that expose unrelated data. Test both directions: a connected school can read only granted company resources, and an unconnected school cannot read them.

## 11. Required tests

- Two concurrent activations competing for the final available seat: exactly one succeeds.
- Cross-organization membership ID cannot consume another organization's capacity.
- Pending invitation does not reserve a seat under the recommended initial policy.
- Invite acceptance without available capacity fails without activating membership.
- Duplicate provider webhook cannot grant duplicate seats.
- Forged/unsigned webhook cannot change subscription or capacity.
- Browser cannot change price, package, quantity, billing status, or entitlement.
- Unauthorized manager cannot see billing details or purchase seats.
- License usage viewer cannot modify subscription.
- Offboarding releases exactly one seat and prevents duplicate release.
- Failed processor revocation is retried and remains auditable.
- Rehire does not silently restore membership or consume a seat without explicit authorization.
- Candidate-only account does not consume employee capacity.
- Schools, counselors, volunteers, and students are not charged and do not consume company employee seats.
- A school can access company information only after that company approves its connection and only within the granted scope.
- A revoked connection immediately blocks future access.
- Student opportunity referrals require valid, scoped student consent and any required guardian consent.
- Every read/write is organization scoped and protected by RLS plus server authorization.

## 12. Release gate

## 11. Required tests

- Two concurrent activations competing for the final available seat: exactly one succeeds.
- Cross-organization membership ID cannot consume another organization's capacity.
- Pending invitation does not reserve a seat under the recommended initial policy.
- Invite acceptance without available capacity fails without activating membership.
- Duplicate provider webhook cannot grant duplicate seats.
- Forged/unsigned webhook cannot change subscription or capacity.
- Browser cannot change price, package, quantity, billing status, or entitlement.
- Unauthorized manager cannot see billing details or purchase seats.
- License usage viewer cannot modify subscription.
- Offboarding releases exactly one seat and prevents duplicate release.
- Failed processor revocation is retried and remains auditable.
- Rehire does not silently restore membership or consume a seat without explicit authorization.
- Candidate-only account does not consume employee capacity.
- Every read/write is organization scoped and protected by RLS plus server authorization.

## 12. Release gate

Do not implement executable migrations or connect a live billing provider until the current ULW migration chain, actual production schema, backup/recovery strategy, separate test project, billing terms, and security test suite are reviewed and approved.