-- Supplier-direct travel payments: store only provider-vault references, never card credentials.
create schema if not exists private;

-- Composite keys support tenant-scoped foreign keys for supplier mappings.
create unique index if not exists company_payment_cards_id_org_uidx
  on public.company_payment_cards (id, organization_id);
create unique index if not exists travel_change_requests_id_org_uidx
  on public.travel_change_requests (id, organization_id);
create unique index if not exists travel_change_requests_id_org_traveler_uidx
  on public.travel_change_requests (id, organization_id, traveler_user_id);

create table if not exists private.travel_supplier_payment_methods (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  company_card_id uuid not null references public.company_payment_cards(id) on delete restrict,
  supplier_code text not null check (supplier_code = lower(supplier_code) and supplier_code ~ '^[a-z0-9][a-z0-9._-]{1,79}$'),
  supplier_payment_method_reference text not null,
  status text not null default 'active' check (status in ('active', 'suspended', 'revoked', 'expired')),
  supported_categories text[] not null default array['flight_change_fee']::text[],
  currency char(3),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint travel_supplier_payment_methods_org_card_fk
    foreign key (company_card_id, organization_id)
    references public.company_payment_cards(id, organization_id) on delete restrict,
  constraint travel_supplier_payment_methods_org_supplier_ref_key
    unique (organization_id, supplier_code, supplier_payment_method_reference),
  constraint travel_supplier_payment_methods_currency_check
    check (currency is null or currency ~ '^[A-Z]{3}$'),
  constraint travel_supplier_payment_methods_categories_check
    check (cardinality(supported_categories) > 0)
);

comment on table private.travel_supplier_payment_methods is
  'Private supplier-vault mapping for an existing company card. Store only supplier-specific opaque references; never PAN, CVV, PIN, or magnetic-stripe data.';
comment on column private.travel_supplier_payment_methods.supplier_payment_method_reference is
  'Opaque reference issued by the named supplier vault; usable only by that supplier integration and treated as sensitive.';

create unique index if not exists travel_supplier_payment_methods_id_org_uidx
  on private.travel_supplier_payment_methods (id, organization_id);

create index if not exists travel_supplier_payment_methods_org_card_idx
  on private.travel_supplier_payment_methods (organization_id, company_card_id, status);

alter table private.travel_supplier_payment_methods enable row level security;
revoke all on private.travel_supplier_payment_methods from public, anon, authenticated;
grant usage on schema private to service_role;
grant all on private.travel_supplier_payment_methods to service_role;

create table if not exists private.travel_payment_quotes (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  travel_request_id uuid not null references public.travel_change_requests(id) on delete restrict,
  reservation_id uuid not null references public.travel_reservations(id) on delete restrict,
  traveler_user_id uuid not null references auth.users(id) on delete restrict,
  supplier_code text not null check (supplier_code = lower(supplier_code) and supplier_code ~ '^[a-z0-9][a-z0-9._-]{1,79}$'),
  supplier_quote_reference text not null,
  supplier_payment_method_id uuid references private.travel_supplier_payment_methods(id) on delete restrict,
  currency char(3) not null check (currency ~ '^[A-Z]{3}$'),
  fare_difference numeric(12,2) not null default 0 check (fare_difference >= 0),
  change_fee numeric(12,2) not null default 0 check (change_fee >= 0),
  total_amount numeric(12,2) generated always as (fare_difference + change_fee) stored,
  quote_expires_at timestamptz not null,
  status text not null default 'ready' check (status in ('ready', 'accepted', 'expired', 'declined', 'processing', 'paid', 'failed', 'cancelled')),
  accepted_by uuid references auth.users(id) on delete set null,
  accepted_at timestamptz,
  quote_snapshot jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint travel_payment_quotes_request_org_traveler_fk
    foreign key (travel_request_id, organization_id, traveler_user_id)
    references public.travel_change_requests(id, organization_id, traveler_user_id) on delete restrict,
  constraint travel_payment_quotes_org_reservation_traveler_fk
    foreign key (reservation_id, organization_id, traveler_user_id)
    references public.travel_reservations(id, organization_id, traveler_user_id) on delete restrict,
  constraint travel_payment_quotes_supplier_quote_key
    unique (organization_id, supplier_code, supplier_quote_reference),
  constraint travel_payment_quotes_id_org_key unique (id, organization_id),
  constraint travel_payment_quotes_supplier_method_org_fk
    foreign key (supplier_payment_method_id, organization_id)
    references private.travel_supplier_payment_methods(id, organization_id) on delete restrict
);

comment on table private.travel_payment_quotes is
  'Private, time-bound supplier quote for an approved travel change. Acceptance and payment state are written only by trusted server-side integration code.';

create index if not exists travel_payment_quotes_request_status_idx
  on private.travel_payment_quotes (organization_id, travel_request_id, status, quote_expires_at);

alter table private.travel_payment_quotes enable row level security;
revoke all on private.travel_payment_quotes from public, anon, authenticated;
grant all on private.travel_payment_quotes to service_role;

alter table public.travel_booking_payments
  add column if not exists payment_route text not null default 'processor',
  add column if not exists supplier_payment_method_id uuid references private.travel_supplier_payment_methods(id) on delete restrict,
  add column if not exists supplier_payment_quote_id uuid references private.travel_payment_quotes(id) on delete restrict,
  add column if not exists supplier_payment_reference text,
  add column if not exists supplier_confirmation_reference text,
  add column if not exists idempotency_key text,
  add column if not exists authorized_by uuid references auth.users(id) on delete set null,
  add column if not exists authorized_at timestamptz,
  add column if not exists quote_expires_at timestamptz;

create unique index if not exists travel_booking_payments_id_org_uidx
  on public.travel_booking_payments (id, organization_id);

alter table public.travel_booking_payments
  add constraint travel_booking_payments_request_org_traveler_fk
    foreign key (travel_request_id, organization_id, traveler_user_id)
    references public.travel_change_requests(id, organization_id, traveler_user_id) on delete restrict,
  add constraint travel_booking_payments_card_org_fk
    foreign key (card_id, organization_id)
    references public.company_payment_cards(id, organization_id) on delete restrict,
  add constraint travel_booking_payments_supplier_method_org_fk
    foreign key (supplier_payment_method_id, organization_id)
    references private.travel_supplier_payment_methods(id, organization_id) on delete restrict,
  add constraint travel_booking_payments_supplier_quote_org_fk
    foreign key (supplier_payment_quote_id, organization_id)
    references private.travel_payment_quotes(id, organization_id) on delete restrict;

alter table public.travel_booking_payments
  add constraint travel_booking_payments_payment_route_check
  check (payment_route in ('processor', 'supplier_direct', 'hosted_checkout'));

create unique index if not exists travel_booking_payments_idempotency_key_uidx
  on public.travel_booking_payments (organization_id, idempotency_key)
  where idempotency_key is not null;

create index if not exists travel_booking_payments_supplier_confirmation_idx
  on public.travel_booking_payments (organization_id, supplier_confirmation_reference)
  where supplier_confirmation_reference is not null;

comment on column public.travel_booking_payments.payment_route is
  'processor is the existing processor flow; supplier_direct means the airline/provider charges its own vaulted company card; hosted_checkout means the supplier handles payment in its own secure checkout.';
comment on column public.travel_booking_payments.supplier_payment_reference is
  'Opaque supplier-specific payment reference only. Never store PAN, CVV, PIN, or raw card credentials.';
comment on column public.travel_booking_payments.idempotency_key is
  'Stable per payment attempt to prevent duplicate supplier charges during retries and timeouts.';


-- Correct tenant correlation in the existing payment insert policy.
drop policy if exists booking_payments_create_authorized on public.travel_booking_payments;
create policy booking_payments_create_authorized
on public.travel_booking_payments
for insert to authenticated
with check (
  booking_employee_id = (select auth.uid())
  and status = 'pending'
  and payment_route = 'processor'
  and supplier_payment_method_id is null
  and supplier_payment_quote_id is null
  and supplier_payment_reference is null
  and private.has_org_permission(organization_id, 'travel.book')
  and exists (
    select 1 from public.travel_change_requests r
    where r.id = travel_booking_payments.travel_request_id
      and r.organization_id = travel_booking_payments.organization_id
      and r.status = 'approved'
      and r.requester_id <> (select auth.uid())
  )
  and exists (
    select 1 from public.company_payment_cards c
    where c.id = travel_booking_payments.card_id
      and c.organization_id = travel_booking_payments.organization_id
      and c.status = 'active'
      and c.limit_frozen_at is null
      and c.currency = travel_booking_payments.currency
      and (c.per_transaction_limit is null or travel_booking_payments.amount <= c.per_transaction_limit)
      and (
        c.cardholder_user_id = (select auth.uid())
        or private.has_org_permission(c.organization_id, 'finance.manage')
        or private.has_org_role(c.organization_id, array['owner'::public.membership_role, 'admin'::public.membership_role])
      )
  )
);


-- Client-side inserts may only use the existing processor route. Supplier-direct
-- and hosted-checkout rows are written by trusted server-side integrations.
alter table public.travel_booking_payments
  add constraint travel_booking_payments_route_reference_check
  check (
    (payment_route = 'processor'
      and supplier_payment_method_id is null
      and supplier_payment_quote_id is null
      and supplier_payment_reference is null)
    or
    (payment_route = 'supplier_direct'
      and supplier_payment_method_id is not null
      and supplier_payment_quote_id is not null)
    or
    (payment_route = 'hosted_checkout'
      and supplier_payment_quote_id is not null)
  );
