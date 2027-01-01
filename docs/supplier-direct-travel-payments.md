# Supplier-direct travel payment foundation

## Decision

UnionLinkWare coordinates authorization and records the outcome. For the supplier-direct route, the airline or booking provider charges the company's existing bank-issued card directly from a card-on-file reference held in that supplier's own vault. ULW does not collect or pass through the funds. Stripe is not required for this route.

A generic card record in company_payment_cards is metadata only. It is not a payment credential. A card must be enrolled separately with each participating supplier through that supplier's secure flow, and the supplier-specific opaque reference is stored in the private schema.

## Data boundaries

- company_payment_cards: existing ULW card metadata, assignment, limits, and last four digits.
- private.travel_supplier_payment_methods: organization/card/supplier mapping to a supplier-issued opaque vault reference. Not exposed to the Data API; service-role integration access only.
- private.travel_payment_quotes: provider quote, exact amount/currency, expiry, reservation and approved travel-change linkage. Not exposed to the Data API; trusted integration access only.
- public.travel_booking_payments: existing payment ledger extended with route, quote/method references, authorization metadata, supplier confirmation reference, and an idempotency key.

No table or integration stores a full PAN, CVV, PIN, track data, or card image. Supplier references are supplier-specific and must not be treated as portable tokens.

## Required execution sequence

1. Verify active organization membership, travel.book permission, reservation ownership, approved travel-change request, assigned active company card, and current ULW card spending controls.
2. Retrieve a fresh supplier quote. Persist the supplier quote reference, amount, currency, fee/fare split, and expiry. Never infer a charge amount from employee-entered text.
3. Show the traveler the supplier, itinerary change, exact total, currency, card brand/last four, and quote expiry.
4. Require explicit traveler acceptance and any configured finance/manager approval. Bind authorization to the exact quote, reservation, supplier, card, amount, and currency.
5. Call only the supplier adapter for that supplier. Send its own vault reference and a stable idempotency key. Never send card credentials through ULW.
6. Treat timeout as unknown, not failed. Query/reconcile the supplier using the same idempotency key before any retry. Do not create a second charge attempt.
7. Mark payment successful only after a verified supplier payment result, and mark the itinerary changed only after a separate supplier booking confirmation.
8. Re-quote and re-authorize if price, currency, card, supplier, itinerary, or quote expiry changes. Supplier 3-D Secure / step-up authentication remains in the supplier's secure flow.

## Supplier adapter contract

Each supplier adapter must explicitly declare whether it supports supplier-specific stored payment methods, quote retrieval and expiry, direct card-on-file charges, idempotency and payment-status lookup, booking-change confirmation and cancellation/refund lookup, and required step-up authentication or hosted checkout fallback.

If any capability is missing, ULW must use a supplier-hosted secure checkout or require the employee/authorized booker to complete payment directly with the supplier. ULW must not display an enabled Accept Changes & Pay action until the provider confirms the route is available.

## Release boundary

This migration is a data-model foundation only. It does not connect an airline, enroll a supplier card, or enable live charges. Production charging requires supplier commercial/API access, security review, server-side adapter implementation, webhook/signature verification where supported, reconciliation tests, and explicit operational enablement.
