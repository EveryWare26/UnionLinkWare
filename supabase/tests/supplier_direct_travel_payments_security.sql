-- Read-only structural security assertions for supplier-direct travel payments.
-- Run after migration in a local Supabase environment or against the configured project.
do $$
declare
  policy_check text;
begin
  if not (select relrowsecurity from pg_class where oid='private.travel_supplier_payment_methods'::regclass) then
    raise exception 'RLS is not enabled on supplier payment methods';
  end if;
  if not (select relrowsecurity from pg_class where oid='private.travel_payment_quotes'::regclass) then
    raise exception 'RLS is not enabled on supplier payment quotes';
  end if;
  if not (select relrowsecurity from pg_class where oid='public.travel_booking_payments'::regclass) then
    raise exception 'RLS is not enabled on travel booking payments';
  end if;

  if exists (
    select 1 from information_schema.role_table_grants
    where table_schema='private'
      and table_name in ('travel_supplier_payment_methods','travel_payment_quotes')
      and grantee in ('anon','authenticated','PUBLIC')
  ) then
    raise exception 'Private supplier payment tables have client-facing grants';
  end if;

  select pg_get_expr(polwithcheck, polrelid) into policy_check
  from pg_policy
  where polrelid='public.travel_booking_payments'::regclass
    and polname='booking_payments_create_authorized';
  if policy_check is null
    or position('r.organization_id = travel_booking_payments.organization_id' in policy_check)=0
    or position('c.organization_id = travel_booking_payments.organization_id' in policy_check)=0
    or position('payment_route = ''processor''' in policy_check)=0 then
    raise exception 'Payment insert policy is missing tenant correlation or processor-only client insert restriction';
  end if;

  if not exists (select 1 from pg_constraint where conrelid='public.travel_booking_payments'::regclass and conname='travel_booking_payments_request_org_traveler_fk')
    or not exists (select 1 from pg_constraint where conrelid='public.travel_booking_payments'::regclass and conname='travel_booking_payments_card_org_fk')
    or not exists (select 1 from pg_constraint where conrelid='public.travel_booking_payments'::regclass and conname='travel_booking_payments_supplier_method_org_fk')
    or not exists (select 1 from pg_constraint where conrelid='public.travel_booking_payments'::regclass and conname='travel_booking_payments_supplier_quote_org_fk') then
    raise exception 'One or more tenant-scoped payment foreign keys are missing';
  end if;

  if not exists (select 1 from pg_indexes where schemaname='public' and tablename='travel_booking_payments' and indexname='travel_booking_payments_idempotency_key_uidx') then
    raise exception 'Payment idempotency index is missing';
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema in ('public','private')
      and table_name in ('travel_booking_payments','travel_supplier_payment_methods','travel_payment_quotes')
      and column_name ~* '(^pan$|card_number|cvv|cvc|security_code|^pin$|track_data)'
  ) then
    raise exception 'A raw card credential column was introduced';
  end if;
end $$;

select 'supplier-direct travel payment structural checks passed' as result;
