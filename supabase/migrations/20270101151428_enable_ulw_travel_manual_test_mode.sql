-- Explicitly isolated ULW manual-test records and non-chargeable payment simulation.
alter table public.travel_reservations
  add column if not exists is_test_record boolean not null default false;
alter table public.travel_change_requests
  add column if not exists is_test_record boolean not null default false;
alter table public.travel_booking_payments
  add column if not exists is_test_record boolean not null default false;
alter table public.financial_transactions
  add column if not exists is_test_record boolean not null default false;

alter table public.company_payment_cards
  drop constraint if exists company_payment_cards_source_check;
alter table public.company_payment_cards
  add constraint company_payment_cards_source_check
  check (card_source = any (array['issuer_pending','existing_bank_card','issuer_api','test_simulation']));

alter table public.travel_booking_payments
  drop constraint if exists travel_booking_payments_payment_route_check;
alter table public.travel_booking_payments
  drop constraint if exists travel_booking_payments_route_reference_check;
alter table public.travel_booking_payments
  add constraint travel_booking_payments_payment_route_check
  check (payment_route = any (array['processor','supplier_direct','hosted_checkout','simulation']));
alter table public.travel_booking_payments
  add constraint travel_booking_payments_route_reference_check
  check (
    (payment_route = 'processor'
      and supplier_payment_method_id is null
      and supplier_payment_quote_id is null
      and supplier_payment_reference is null
      and is_test_record = false)
    or
    (payment_route = 'supplier_direct'
      and supplier_payment_method_id is not null
      and supplier_payment_quote_id is not null
      and is_test_record = false)
    or
    (payment_route = 'hosted_checkout'
      and supplier_payment_quote_id is not null
      and is_test_record = false)
    or
    (payment_route = 'simulation'
      and is_test_record = true
      and supplier_payment_method_id is null
      and supplier_payment_quote_id is null
      and supplier_payment_reference is null)
  );

create index if not exists travel_reservations_test_records_idx
  on public.travel_reservations (organization_id, created_at desc) where is_test_record = true;
create index if not exists travel_change_requests_test_records_idx
  on public.travel_change_requests (organization_id, created_at desc) where is_test_record = true;
create index if not exists travel_booking_payments_test_records_idx
  on public.travel_booking_payments (organization_id, created_at desc) where is_test_record = true;

comment on column public.travel_booking_payments.is_test_record is
  'True only for ULW internal simulation records. payment_route=simulation can never invoke an external payment provider or charge a card.';
