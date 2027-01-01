alter table public.company_payment_cards
  add column if not exists open_spending_limit boolean not null default false,
  add column if not exists limit_frozen_at timestamptz,
  add column if not exists limit_freeze_reason text;

alter table public.company_payment_cards
  drop constraint if exists company_payment_cards_status_check;
alter table public.company_payment_cards
  add constraint company_payment_cards_status_check
  check (status = any (array['pending','active','frozen','suspended','cancelled','expired','revoked']::text[]));

comment on column public.company_payment_cards.open_spending_limit is
  'Employer-authorized flexible ULW policy mode; does not override issuer limits.';
comment on column public.company_payment_cards.limit_frozen_at is
  'Timestamp when ULW automatically froze the card record after reaching a configured limit.';
