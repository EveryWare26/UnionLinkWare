-- Run after migration in a disposable Supabase branch or local database.
select n.nspname, c.relname, c.relrowsecurity
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='private' and c.relname in ('travel_supplier_payment_methods','travel_payment_quotes');

select table_name, grantee, privilege_type
from information_schema.role_table_grants
where table_schema='private' and table_name in ('travel_supplier_payment_methods','travel_payment_quotes')
order by table_name, grantee, privilege_type;

select pg_get_expr(polwithcheck, polrelid) as with_check
from pg_policy
where polrelid='public.travel_booking_payments'::regclass
  and polname='booking_payments_create_authorized';

select conname, pg_get_constraintdef(oid)
from pg_constraint
where conrelid='public.travel_booking_payments'::regclass
  and conname in ('travel_booking_payments_request_org_fk','travel_booking_payments_card_org_fk','travel_booking_payments_supplier_method_org_fk','travel_booking_payments_supplier_quote_org_fk')
order by conname;

select indexname, indexdef from pg_indexes
where schemaname='public' and tablename='travel_booking_payments'
  and indexname='travel_booking_payments_idempotency_key_uidx';

select column_name from information_schema.columns
where table_schema in ('public','private')
  and table_name in ('travel_booking_payments','travel_supplier_payment_methods','travel_payment_quotes')
  and column_name ~* '(pan|card_number|cvv|cvc|security_code|pin|track_data)';
