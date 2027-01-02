begin;
create or replace function private.provision_verified_school_subscription()
returns trigger language plpgsql security definer set search_path=''
as $$
declare v_plan_id uuid;
begin
 if new.status <> 'verified' then return new; end if;
 select id into v_plan_id from public.subscription_plans where code='school' and active=true limit 1;
 if v_plan_id is null then raise exception 'Active school subscription plan is not configured.'; end if;
 insert into public.organization_subscriptions(organization_id,plan_id,status,included_seats,additional_seats,current_period_start,current_period_end,cancel_at_period_end)
 values(new.organization_id,v_plan_id,'active',1,0,now(),now()+interval '100 years',false)
 on conflict(organization_id) do update set plan_id=excluded.plan_id,status='active',included_seats=1,additional_seats=0,updated_at=now();
 return new;
end;
$$;
revoke all on function private.provision_verified_school_subscription() from public,anon,authenticated;
drop trigger if exists school_verification_provision_subscription on public.school_verifications;
create trigger school_verification_provision_subscription after insert or update of status on public.school_verifications
for each row execute function private.provision_verified_school_subscription();
-- Backfill subscriptions only for schools that already passed institutional email verification.
do $$
declare r record; v_plan uuid;
begin
 select id into v_plan from public.subscription_plans where code='school' and active=true limit 1;
 if v_plan is not null then
  for r in select organization_id from public.school_verifications where status='verified' loop
   insert into public.organization_subscriptions(organization_id,plan_id,status,included_seats,additional_seats,current_period_start,current_period_end,cancel_at_period_end)
   values(r.organization_id,v_plan,'active',1,0,now(),now()+interval '100 years',false)
   on conflict(organization_id) do update set plan_id=excluded.plan_id,status='active',included_seats=1,additional_seats=0,updated_at=now();
  end loop;
 end if;
end $$;
commit;