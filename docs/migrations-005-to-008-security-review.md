# UnionLinkWare migrations 005–008 security review

**Branch reviewed:** `feature/dashboard-navigation`  
**Status:** Review notes only. No migration was applied and no production database was changed.

## Summary

Migrations 005–008 establish employee onboarding, candidate invitations, private candidate submissions, and an atomic hiring workflow. The overall direction is reasonable, but the chain is not ready for production execution. The findings below require correction, threat review, or validation in a separate Supabase project.

## Findings

### 1. Hiring can reactivate an inactive membership and overwrite roles

**Location:** `008_atomic_candidate_hiring.sql`, membership `INSERT ... ON CONFLICT DO UPDATE`.

The conflict branch sets `active = true`, resets onboarding state, and changes roles other than owner/admin/manager to `employee`. This can reactivate a previously offboarded person and can overwrite roles such as student, employer, counselor, or viewer. It may also create unintended access for a user with an existing membership.

**Required correction:** Do not silently reactivate or change an existing membership during candidate hiring. Use an explicit, separately authorized rehire/reactivation workflow. For the initial hire path, reject an existing organization membership unless a deliberate rehire policy has been designed and tested.

### 2. Hiring does not reserve or validate a purchased ULW seat

**Location:** `008_atomic_candidate_hiring.sql`.

The function creates an active organization membership but does not check company subscription status, purchased seat entitlement, or available capacity.

**Required correction:** When subscription licensing is implemented, hiring/membership activation and seat allocation must be one transaction. Lock the relevant organization entitlement/accounting row (or use an equivalent concurrency-safe design), verify the subscription permits new allocations, and create the seat allocation before committing the membership. A failed capacity check must roll back the entire hire. Rehire and seat reallocation must follow explicit rules.

### 3. Migration 005 policy creation is not safely rerunnable after partial execution

**Location:** `005_employee_lifecycle_and_finance.sql`.

Several `CREATE POLICY` statements do not first drop an existing policy of the same name. A partial migration run followed by retry may fail on duplicate policy names. `CREATE TABLE IF NOT EXISTS` does not reconcile an existing table's columns, constraints, grants, or policies.

**Required correction:** Make the migration strategy deliberate and test failure/retry behavior. Do not assume the file is idempotent just because it uses `IF NOT EXISTS` for tables and indexes.

### 4. Candidate portal invitation workflow is a critical dependency not established by the SQL

**Location:** `006_candidate_portal_invitations.sql` and `007_candidate_profiles_and_private_submissions.sql`.

The schema stores a token hash and provides a self-read policy for accepted invitations, but the SQL does not implement the trusted invitation creation, secure random token generation, email delivery, hash verification, expiry/revocation checks, one-time acceptance, or verified-email matching workflow.

**Required correction:** Confirm and review the server-side invitation workflow before enabling candidate applications. The raw token must be high-entropy, shown only to the invitee, stored only as a cryptographic hash, accepted once, bound to the verified invited email, and protected against replay and enumeration.

### 5. Candidate application transition guard relies on a custom transaction setting

**Location:** `007_candidate_profiles_and_private_submissions.sql` and `008_atomic_candidate_hiring.sql`.

The trigger blocks a transition to `hired` unless `app.ulw_hire_workflow` is set to `on`; the security-definer hiring function sets it transaction-locally. This is a useful workflow guard, but custom PostgreSQL settings are not intrinsically secret or a standalone authorization boundary.

**Required correction:** Verify all exposed RPC and SQL execution paths, ensure no untrusted callable function can set the flag and update applications, and retain the independent organization-role authorization and application row lock. Prefer a stronger database-enforced transition design if the threat review finds a bypass.

### 6. Storage and application access require integration testing

**Location:** `007_candidate_profiles_and_private_submissions.sql`.

The candidate bucket is private and the policies scope applicant uploads to a UUID folder and employer reads to application file paths. This is a good baseline, but it needs tests for path collisions, replacement/overwrite behavior, cross-tenant reads, application withdrawal/deletion, signed URL issuance, and the effects of invitation revocation or employee offboarding. The bucket upsert also changes size/MIME configuration on an existing bucket, so existing objects and intended configuration must be checked before execution.

### 7. Onboarding state and role access depend on the full migration chain

**Location:** `005_employee_lifecycle_and_finance.sql`, `008_atomic_candidate_hiring.sql`, and `009_enforced_onboarding_access_gate.sql`.

Migration 005 contains an initial onboarding refresh function; migration 009 replaces it with stricter verification and gate logic. The corrected 009 review branch also fixes malformed dollar quoting, prevents an empty required-item set from silently unlocking a user, refreshes both old and new programs when an item is moved, and aligns `can_manage_membership` with the onboarding gate.

**Required correction:** Validate the exact ordered chain and all existing policies/functions against a clean non-production database. Review any direct membership-role checks that do not use the gated helper. Do not apply 009 from the development branch; use the corrected review-branch version only after full validation and merge approval.

## Required release gates

1. Review migrations 001–009 together, including grants, RLS policies, triggers, function ownership, search paths, and dependencies.
2. Reconcile all statements against the actual production schema and data using read-only inspection.
3. Establish and verify a backup/recovery plan for the production Supabase project.
4. Test the full migration chain in a separate non-production Supabase project, including interrupted/retried migrations.
5. Test hiring, rehire, offboarding, invitation expiry/replay/email mismatch, file access, onboarding lockout, and concurrent seat allocation.
6. Implement billing and seat entitlements before allowing paid-company hiring or membership allocation to consume licenses.
7. Obtain security and legal review where required.

**No production SQL was executed as part of this review.**