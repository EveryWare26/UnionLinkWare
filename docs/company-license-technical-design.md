# ULW Company License Technical Design

**Status:** Technical architecture proposal with approved school-seat policy.

## School entitlement policy

Verified school organizations receive the free School package with **unlimited seats**. The entitlement covers authorized school staff, counselors, and student accounts under the school organization. There is no per-seat charge, no paid company-seat cap, and no add-on seat fee for a verified school.

School verification is required before the unlimited entitlement is activated. School memberships remain scoped to education/community permissions; unlimited seat quantity does not grant company employee permissions or access to private employer data.

The school package is distinct from paid company packages. A school-company connection is a separately approved, scoped relationship and does not convert school memberships into company employee memberships or consume the company's paid employee-seat pool.

## Paid company package policy

Paid company packages retain their approved included seat quantities and add-on seat rates. The school unlimited-seat entitlement must never be inferred from a client-supplied value; the server reads the active subscription's trusted plan record and checks the unlimited_seats feature flag before bypassing the normal capacity check.

## Security and audit requirements

- Only verified school organizations may be assigned the School package.
- Only authorized school administrators can manage school memberships.
- Seat allocation remains organization-scoped, transactional, and audited.
- Unlimited school seats do not waive role-based access controls, RLS, consent, or student privacy requirements.
- School staff and students cannot access employee directories, payroll, company payment cards, internal HR cases, or confidential company resources unless a separately approved connection explicitly grants a permitted resource.
- Changes to school verification or package entitlement must be performed by authorized ULW administrators and audited.
