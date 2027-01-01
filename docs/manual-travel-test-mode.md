# UnionLinkWare Manual Travel Test Mode

## What this enables

The Travel screen includes an administrator-only test lab for exercising a complete local workflow without Expedia, an airline, a bank, a card issuer, a processor, or a payment network.

1. Create a sample flight or hotel reservation and a pending change request.
2. Create a test-only company card metadata record (last four 4242, no credentials).
3. Approve or deny the pending test request.
4. Generate a 15-minute quote for the approved request and matching test card.
5. Simulate success or decline.
6. Review test payment/transaction history and reset test records.

## Permissions

- Owner/admin: full manual test lab.
- Travel management permission: create demo reservations/requests and reset test records.
- Travel approval permission: approve or deny demo requests.
- Finance management permission: create test cards, quotes, and simulated payment outcomes.

The server actions re-check the signed-in user, active organization membership, and action-specific permissions. The privileged service-role key remains server-side.

## Test isolation and payment safety

- Test cards use card_source = test_simulation. They contain metadata only and cannot be charged.
- Test reservations, requests, payments and financial ledger entries are tagged is_test_record = true.
- Simulated payments use payment_route = simulation, a unique quote-derived idempotency key, and an atomic database function.
- Private quote records are accessed only through service-role-only RPCs.
- The simulator never contacts Expedia, an airline, a card issuer, Stripe, a bank, or any other payment service.
- A simulated success is not an airline confirmation and does not change an external booking.
- Never enter PAN, CVV, PIN, track data, or a card image into ULW test mode.

## Reset

Use Reset all ULW test data in the test lab. It deletes only records explicitly marked as test records in the current organization, plus test card records and their related test quotes. Do not use this on production financial data.

## What remains external

Live supplier-direct payment requires an approved supplier partnership, real supplier-specific vaulted payment references, provider API credentials, provider-supported quote and booking-change endpoints, webhook/reconciliation work, and a separate release/security review. The test lab does not substitute for those integrations.
