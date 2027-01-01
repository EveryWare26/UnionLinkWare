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


-- Keep private quote storage off the Data API. These narrow RPCs are callable
-- only with the server-side service role after the authenticated server action
-- has verified organization membership and permissions.
create or replace function public.ulw_test_create_quote(
  p_organization_id uuid, p_request_id uuid, p_card_id uuid,
  p_amount numeric, p_currency text, p_actor_id uuid
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare r record; c record; q record;
begin
  if p_amount <= 0 or p_amount > 100000 or upper(p_currency) !~ '^[A-Z]{3}$' then
    raise exception 'Invalid test quote amount or currency';
  end if;
  select id,reservation_id,traveler_user_id,status into r
  from public.travel_change_requests
  where id=p_request_id and organization_id=p_organization_id and is_test_record=true;
  if not found or r.status <> 'approved' then raise exception 'Approved test request not found'; end if;
  select id,cardholder_user_id,status,currency,per_transaction_limit,limit_frozen_at,card_source,last4
  into c from public.company_payment_cards
  where id=p_card_id and organization_id=p_organization_id;
  if not found or c.card_source <> 'test_simulation' or c.status <> 'active' or c.limit_frozen_at is not null
    or c.cardholder_user_id <> r.traveler_user_id or c.currency <> upper(p_currency)
    or (c.per_transaction_limit is not null and p_amount > c.per_transaction_limit) then
    raise exception 'Test card is not eligible for this quote';
  end if;
  insert into private.travel_payment_quotes (
    organization_id,travel_request_id,reservation_id,traveler_user_id,
    supplier_code,supplier_quote_reference,currency,fare_difference,change_fee,
    quote_expires_at,status,quote_snapshot
  ) values (
    p_organization_id,r.id,r.reservation_id,r.traveler_user_id,
    'ulw_simulator','ULW-SIM-'||upper(substr(gen_random_uuid()::text,1,12)),
    upper(p_currency),p_amount,0,now()+interval '15 minutes','ready',
    jsonb_build_object('test_mode',true,'supplier','ULW Test Simulator','card_last4',c.last4,
      'exact_total',p_amount,'no_live_supplier_call',true)
  ) returning * into q;
  return to_jsonb(q);
end;
$$;

create or replace function public.ulw_test_list_quotes(p_organization_id uuid)
returns jsonb language sql security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id',q.id,'travel_request_id',q.travel_request_id,'currency',q.currency,
    'total_amount',q.total_amount,'quote_expires_at',q.quote_expires_at,
    'status',q.status,'supplier_quote_reference',q.supplier_quote_reference
  ) order by q.created_at desc),'[]'::jsonb)
  from private.travel_payment_quotes q
  where q.organization_id=p_organization_id
    and q.quote_snapshot->>'test_mode'='true';
$$;

create or replace function public.ulw_test_get_quote(p_organization_id uuid,p_quote_id uuid)
returns jsonb language sql security definer set search_path = ''
as $$
  select to_jsonb(q) from private.travel_payment_quotes q
  where q.organization_id=p_organization_id and q.id=p_quote_id
    and q.quote_snapshot->>'test_mode'='true';
$$;


create or replace function public.ulw_test_update_quote(
  p_organization_id uuid,p_quote_id uuid,p_status text,p_actor_id uuid
) returns boolean language plpgsql security definer set search_path = ''
as $$
begin
  if p_status not in ('failed','expired') then raise exception 'Use the atomic payment simulator for paid status'; end if;
  update private.travel_payment_quotes
  set status=p_status,updated_at=now()
  where id=p_quote_id and organization_id=p_organization_id
    and quote_snapshot->>'test_mode'='true' and status='ready';
  return found;
end;
$$;

create or replace function public.ulw_test_delete_quotes(p_organization_id uuid,p_request_ids uuid[])
returns integer language plpgsql security definer set search_path = ''
as $$
declare n integer;
begin
  delete from private.travel_payment_quotes q
  where q.organization_id=p_organization_id
    and q.travel_request_id=any(p_request_ids)
    and q.quote_snapshot->>'test_mode'='true';
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke all on function public.ulw_test_delete_quotes(uuid,uuid[]) from public,anon,authenticated;
grant execute on function public.ulw_test_delete_quotes(uuid,uuid[]) to service_role;


-- Perform a simulated charge, ledger entry, quote transition and request
-- completion atomically. This function never calls a payment network.
create or replace function public.ulw_test_simulate_payment(
  p_organization_id uuid,p_quote_id uuid,p_card_id uuid,
  p_actor_id uuid,p_outcome text
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare q record; c record; r record; pay_id uuid; now_at timestamptz := now();
begin
  if p_outcome not in ('succeeded','failed') then raise exception 'Invalid simulation outcome'; end if;
  select * into q from private.travel_payment_quotes
  where id=p_quote_id and organization_id=p_organization_id
    and quote_snapshot->>'test_mode'='true'
  for update;
  if not found or q.status <> 'ready' then raise exception 'Ready test quote not found or already processed'; end if;
  if q.quote_expires_at <= now_at then
    update private.travel_payment_quotes set status='expired',updated_at=now_at where id=q.id;
    raise exception 'Test quote expired; generate a new quote';
  end if;
  select * into r from public.travel_change_requests
  where id=q.travel_request_id and organization_id=p_organization_id and is_test_record=true;
  if not found or r.status <> 'approved' then raise exception 'Approved test request not found'; end if;
  select * into c from public.company_payment_cards
  where id=p_card_id and organization_id=p_organization_id;
  if not found or c.card_source <> 'test_simulation' or c.status <> 'active'
    or c.limit_frozen_at is not null or c.cardholder_user_id <> q.traveler_user_id
    or c.currency <> q.currency
    or (c.per_transaction_limit is not null and q.total_amount > c.per_transaction_limit) then
    raise exception 'Test card is not eligible for this quote';
  end if;
  if exists(select 1 from public.travel_booking_payments
    where organization_id=p_organization_id and idempotency_key='ulw-test-'||q.id::text) then
    raise exception 'This test quote already has a payment record';
  end if;
  insert into public.travel_booking_payments (
    organization_id,travel_request_id,traveler_user_id,booking_employee_id,card_id,
    booking_category,provider_name,booking_details,amount,currency,status,payment_route,
    is_test_record,idempotency_key,authorized_by,authorized_at,quote_expires_at,
    supplier_confirmation_reference,paid_at,failure_reason
  ) values (
    p_organization_id,q.travel_request_id,q.traveler_user_id,p_actor_id,p_card_id,
    'flight_change_fee','ULW Test Simulator',
    jsonb_build_object('test_mode',true,'quote_id',q.id,'card_last4',c.last4,
      'simulated_outcome',p_outcome,'message','No funds were moved.'),
    q.total_amount,q.currency,p_outcome,'simulation',true,'ulw-test-'||q.id::text,
    p_actor_id,now_at,q.quote_expires_at,
    case when p_outcome='succeeded' then 'ULW-TEST-CONF-'||substr(q.id::text,1,8) else null end,
    case when p_outcome='succeeded' then now_at else null end,
    case when p_outcome='failed' then 'Simulated decline — no charge attempted.' else null end
  ) returning id into pay_id;
  if p_outcome='succeeded' then
    insert into public.financial_transactions (
      organization_id,amount,currency,status,merchant_name,is_test_record,
      authorized_cardholder_user_id,card_id,occurred_at,transaction_type,created_by
    ) values (
      p_organization_id,q.total_amount,q.currency,'completed',
      'ULW TEST SIMULATOR · NO CHARGE',true,q.traveler_user_id,p_card_id,
      now_at,'fee',p_actor_id
    );
    update private.travel_payment_quotes set status='paid',accepted_by=p_actor_id,
      accepted_at=now_at,updated_at=now_at where id=q.id;
    update public.travel_change_requests set status='completed',
      provider_reference='ULW-TEST-CONF-'||substr(q.id::text,1,8),
      decision_note='Simulated supplier confirmation only — no external booking was changed.',
      updated_at=now_at
    where id=q.travel_request_id and organization_id=p_organization_id and is_test_record=true;
  else
    update private.travel_payment_quotes set status='failed',accepted_by=p_actor_id,
      accepted_at=now_at,updated_at=now_at where id=q.id;
  end if;
  return jsonb_build_object('payment_id',pay_id,'outcome',p_outcome,
    'message',case when p_outcome='succeeded'
      then 'Simulated success recorded. No real charge or supplier booking occurred.'
      else 'Simulated failure recorded. No real charge occurred.' end);
end;
$$;
revoke all on function public.ulw_test_simulate_payment(uuid,uuid,uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.ulw_test_simulate_payment(uuid,uuid,uuid,uuid,text) to service_role;


-- SECURITY: all SECURITY DEFINER test RPCs are server-only. PostgreSQL grants
-- EXECUTE to PUBLIC by default unless explicitly revoked.
revoke all on function public.ulw_test_create_quote(uuid,uuid,uuid,numeric,text,uuid) from public, anon, authenticated;
revoke all on function public.ulw_test_list_quotes(uuid) from public, anon, authenticated;
revoke all on function public.ulw_test_get_quote(uuid,uuid) from public, anon, authenticated;
revoke all on function public.ulw_test_update_quote(uuid,uuid,text,uuid) from public, anon, authenticated;
revoke all on function public.ulw_test_delete_quotes(uuid,uuid[]) from public, anon, authenticated;
revoke all on function public.ulw_test_simulate_payment(uuid,uuid,uuid,uuid,text) from public, anon, authenticated;
grant execute on function public.ulw_test_create_quote(uuid,uuid,uuid,numeric,text,uuid) to service_role;
grant execute on function public.ulw_test_list_quotes(uuid) to service_role;
grant execute on function public.ulw_test_get_quote(uuid,uuid) to service_role;
grant execute on function public.ulw_test_update_quote(uuid,uuid,text,uuid) to service_role;
grant execute on function public.ulw_test_delete_quotes(uuid,uuid[]) to service_role;
grant execute on function public.ulw_test_simulate_payment(uuid,uuid,uuid,uuid,text) to service_role;
