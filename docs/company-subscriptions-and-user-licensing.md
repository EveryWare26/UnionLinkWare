# UnionLinkWare Company Subscriptions & User Licensing

**Status:** Product and data-model proposal only. Not an executable migration or active billing feature.

## 1. Product objective

Offer UnionLinkWare as a company subscription package with an overall subscription price and a defined number of included user licenses. Companies may purchase additional licenses as their workforce grows. The model must support organizations from early-stage startups through large enterprises without requiring a separate product for each size.

The package determines the platform capabilities and included license quantity. Additional seats increase the company's authorized user capacity without requiring the company to replace its package.

## 2. Core licensing terms

- **Subscription package:** The company's selected ULW plan, with a published price, billing cadence, included license quantity, and feature entitlements.
- **Purchased licenses:** Total seats the company is entitled to use under its package plus purchased add-ons.
- **Allocated licenses:** Seats assigned to active company personnel who have accepted membership and are entitled to access the organization's ULW workspace.
- **Available licenses:** Purchased licenses minus allocated licenses and any explicitly reserved seats.
- **Additional licenses:** Extra seats purchased by an authorized billing administrator as the company grows.
- **Reallocation:** A released seat becomes available for a different employee after the former employee's company access is securely offboarded.

A license is an entitlement to a company-linked user seat. It is not ownership of the employee's personal ULW account or personal data.

## 3. Company-facing license dashboard

Authorized personnel should see a clear usage summary, for example:

| License measure | Example |
|---|---:|
| Included with package | 25 |
| Additional licenses purchased | 10 |
| Total purchased licenses | 35 |
| Allocated / in use | 29 |
| Available to assign | 6 |

The figures above are illustrative only.

The dashboard should also show:
- package name and current subscription status;
- renewal date and billing cadence;
- included and additional license quantities;
- allocated, available, and optionally invitation-reserved seats;
- a searchable list of allocated seats and their company membership status;
- purchase history, invoices, and subscription changes for authorized billing personnel;
- warnings when availability is low or the company reaches its limit.

Only authorized organization owners or specifically designated billing administrators should see billing details or buy/change seats. Other authorized managers may receive license-usage visibility if the company grants that permission. Ordinary employees should not see company billing data.

## 4. Seat allocation and employee lifecycle

1. When an organization activates a paid package, its included licenses become available.
2. An authorized company administrator invites or adds a person.
3. A license is allocated when the person accepts the company invitation and the membership becomes active. The system must atomically check capacity to prevent two simultaneous invitations/acceptances from consuming the same final seat.
4. When an employee leaves, the company's trusted offboarding workflow disables the company membership and revokes company-scoped access, sessions/tokens as appropriate, company-card access, and other company entitlements.
5. Once offboarding is confirmed, the seat is released to the company's available pool and may be assigned to another employee.
6. The employee's personal ULW identity and personal data remain separate from company-owned data, subject to the applicable retention, privacy, and legal requirements.

Do not release a seat merely because an administrator hides a user or changes a display status. Seat release must be tied to a verified company-membership offboarding transition. Keep an audit record of allocation, release, and reassignment.

A company should be able to reallocate a seat without purchasing another license, provided its total active allocations remain within its purchased entitlement.

## 5. Purchasing and subscription changes

- Show package pricing and included licenses before checkout.
- Allow authorized billing administrators to purchase additional seats without changing the base package.
- Make the price, quantity, billing cadence, taxes, renewal behavior, and any proration clear before confirmation.
- Support package upgrades and additional seats as the company grows.
- Define downgrade rules so a company cannot reduce its purchased quantity below its active allocations without first releasing seats or choosing an effective future date.
- Handle failed payments, grace periods, cancellation, expiration, refunds, and charge disputes through a trusted billing workflow.
- Never silently remove employee data or immediately disable access solely because a payment retry failed; apply clearly disclosed grace and suspension rules.
- Keep invoices and payment methods in a compliant payment provider. ULW should store provider customer/subscription identifiers and transaction references, not raw card numbers or CVV.

Pricing, package names, billing cadence, and the included seat count for each tier remain business decisions and should not be hard-coded until approved.

## 6. Enterprise and startup scalability

Use one consistent entitlement model across all package sizes. Packages may vary in feature access, support level, included seats, and enterprise controls, but the same seat accounting rules should apply.

Potential future enterprise capabilities include:
- multiple departments, sites, and subsidiaries under one billing relationship;
- centralized seat pools with controlled allocation across subsidiaries;
- delegated billing and license administrators;
- consolidated invoices and purchase orders;
- annual contracts and negotiated seat commitments;
- usage exports and audit reports;
- identity-provider/SSO provisioning and automated joiner-mover-leaver workflows.

These are future capabilities, not promises that they are currently available.

## 7. Proposed data entities

Logical design only; final table names and schema must be reconciled with the existing database before migration design.

| Entity | Purpose | Important controls |
|---|---|---|
| Subscription package catalog | Defines available plans | Versioned package identifier, price/currency/cadence, included seats, feature entitlements, active dates |
| Organization subscription | Connects a company to its purchased package | organization_id, provider subscription ID, status, billing period, package version |
| Seat entitlement ledger | Records seat grants and adjustments | organization_id, source (included/add-on/contract), quantity, effective dates, immutable grant/revoke events |
| Seat allocations | Tracks which company membership consumes a seat | organization_id, membership_id, allocated_at, released_at, allocation status |
| Billing customer mapping | Maps organization to payment provider customer | provider name and customer ID; no card PAN/CVV |
| Billing events / invoices | Tracks provider-sourced billing state | provider event ID with idempotency, invoice reference, amount, currency, status, timestamps |
| Billing administrator assignments | Controls who can manage company billing | organization scope, user/membership, explicit permission, trusted change history |

The source of truth for available capacity should be derived transactionally from valid entitlements and active allocations, not from a client-editable counter. If a cached count is used for performance, it must be maintained by trusted database/server operations and reconciled against the ledger.

## 8. Security, audit, and integrity requirements

- Enforce organization scope on every subscription, entitlement, allocation, and billing record.
- Use server-side authorization and Supabase RLS; never trust a client-supplied organization ID, seat count, price, role, or billing status.
- Only trusted billing-provider webhooks/server workflows may confirm purchases, renewals, refunds, or payment status. Verify webhook signatures and use idempotency keys.
- Only authorized company billing administrators may initiate purchases or change subscriptions.
- Only authorized organization administrators may allocate seats through valid membership workflows.
- Enforce seat capacity inside a transaction with row locking or an equivalent concurrency-safe mechanism.
- Make entitlement grant/revoke and seat allocation/release auditable and resistant to client alteration.
- Prevent an employee from transferring a company seat to another user or retaining company access after offboarding.
- Do not grant a new seat to an inactive, suspended, or offboarded membership.
- Separate platform subscription billing permissions from ordinary organization roles where appropriate.
- Provide a reconciliation process to compare ULW entitlements with the payment provider and detect discrepancies.

## 9. Free school and community access

ULW will not charge schools, counselors, volunteers, or students to use the platform. These users receive limited community/education access and do not consume a company's purchased employee licenses. They are not required to buy a company package or add-on seat.

A school may connect with multiple companies, and a company may connect with multiple schools. Each school-company relationship is approved and managed independently; approval of one relationship never grants access to another organization. Schools can send connection requests to companies. An authorized company representative decides whether to approve or decline. Once approved, the school can view only the information the company has designated for that connection, such as available positions, approved company resources, career pathways, and employer-provided opportunity information. A company may revoke the connection, which blocks future access to connection-scoped information.

School access does not grant access to employee records, private HR materials, financial information, payment cards, confidential resources, or any other company data not explicitly shared. Company HR remains responsible for reviewing and maintaining its own listings and benefit information; ULW does not approve or guarantee employer claims.

School personnel may help students discover or pursue opportunities, but student information must remain private by default. A school connection alone does not authorize access to a student's profile or sharing of their personal information. Referrals require the student's informed, opportunity-specific consent and any parent/guardian consent required by law or policy. Share only the minimum necessary information.

## 10. Decisions required before implementation

The following business choices remain open:
- package names and feature differences;
- price and billing cadence (monthly, annual, or both);
- included seats per package;
- price per additional seat and whether add-ons are recurring;
- whether pending invitations reserve seats, and for how long;
- treatment of seasonal, temporary, contractor, student, and external partner accounts;
- grace period and read-only/suspension behavior after failed payment;
- downgrade, cancellation, refund, and data-retention rules;
- enterprise contract and consolidated billing requirements.

## 11. Implementation gates

Do not create or apply production migrations for this feature until:
1. the existing migration chain and live schema are fully reviewed;
2. production backup and recovery are available and verified;
3. a separate non-production Supabase project is available;
4. billing provider workflows, webhook verification, and idempotency are designed;
5. RLS and concurrency tests cover cross-organization access, seat over-allocation, reallocation, offboarding, and billing authorization;
6. legal review covers subscription terms, renewal/cancellation, refunds, taxes, and privacy/retention.

**This document records the product requirement and proposed architecture only. It does not activate billing, purchase licenses, or change any database.**