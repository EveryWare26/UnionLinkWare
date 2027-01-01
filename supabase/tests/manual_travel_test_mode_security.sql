-- Structural regression checks for ULW manual travel test mode.
do $$
declare v_count integer; v_def text;
begin
  select count(*) into v_count from information_schema.columns
  where table_schema='public' and table_name in
    ('travel_reservations','travel_change_requests','travel_booking_payments','financial_transactions')
    and column_name='is_test_record';
  if v_count <> 4 then raise exception 'Expected four explicit test-record flags; found %',v_count; end if;

  select pg_get_constraintdef(oid) into v_def from pg_constraint
  where conrelid='public.travel_booking_payments'::regclass
    and conname='travel_booking_payments_route_reference_check';
  if v_def is null or position('simulation' in v_def)=0 or position('is_test_record' in v_def)=0 then
    raise exception 'Simulation payment route is not constrained to test records';
  end if;

  select pg_get_functiondef('public.ulw_test_simulate_payment(uuid,uuid,uuid,uuid,text)'::regprocedure) into v_def;
  if position('insert into public.financial_transactions' in lower(v_def))=0
    or position('insert into public.travel_booking_payments' in lower(v_def))=0 then
    raise exception 'Atomic simulator function is missing required ledger writes';
  end if;

  if has_function_privilege('authenticated','public.ulw_test_simulate_payment(uuid,uuid,uuid,uuid,text)','EXECUTE')
    or has_function_privilege('authenticated','public.ulw_test_create_quote(uuid,uuid,uuid,numeric,text,uuid)','EXECUTE')
    or has_function_privilege('authenticated','public.ulw_test_list_quotes(uuid)','EXECUTE')
    or has_function_privilege('authenticated','public.ulw_test_get_quote(uuid,uuid)','EXECUTE')
    or has_function_privilege('authenticated','public.ulw_test_update_quote(uuid,uuid,text,uuid)','EXECUTE')
    or has_function_privilege('authenticated','public.ulw_test_delete_quotes(uuid,uuid[])','EXECUTE') then
    raise exception 'Authenticated clients must not execute service-only test RPCs';
  end if;

  if has_function_privilege('anon','public.ulw_test_simulate_payment(uuid,uuid,uuid,uuid,text)','EXECUTE')
    or has_function_privilege('anon','public.ulw_test_create_quote(uuid,uuid,uuid,numeric,text,uuid)','EXECUTE')
    or has_function_privilege('anon','public.ulw_test_list_quotes(uuid)','EXECUTE')
    or has_function_privilege('anon','public.ulw_test_get_quote(uuid,uuid)','EXECUTE')
    or has_function_privilege('anon','public.ulw_test_update_quote(uuid,uuid,text,uuid)','EXECUTE')
    or has_function_privilege('anon','public.ulw_test_delete_quotes(uuid,uuid[])','EXECUTE') then
    raise exception 'Anonymous clients must not execute service-only test RPCs';
  end if;

  if not has_function_privilege('service_role','public.ulw_test_simulate_payment(uuid,uuid,uuid,uuid,text)','EXECUTE')
    or not has_function_privilege('service_role','public.ulw_test_create_quote(uuid,uuid,uuid,numeric,text,uuid)','EXECUTE')
    or not has_function_privilege('service_role','public.ulw_test_list_quotes(uuid)','EXECUTE')
    or not has_function_privilege('service_role','public.ulw_test_get_quote(uuid,uuid)','EXECUTE')
    or not has_function_privilege('service_role','public.ulw_test_update_quote(uuid,uuid,text,uuid)','EXECUTE')
    or not has_function_privilege('service_role','public.ulw_test_delete_quotes(uuid,uuid[])','EXECUTE') then
    raise exception 'Service role must execute test RPCs';
  end if;

  if has_table_privilege('authenticated','private.travel_payment_quotes','SELECT') then
    raise exception 'Authenticated clients must not read private travel quotes';
  end if;
end $$;
