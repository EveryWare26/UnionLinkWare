begin;

create or replace function private.choose_existing_company_cards(p_organization_id uuid)
returns void language plpgsql security definer set search_path=''
as $$
declare actor uuid := (select auth.uid());
begin
 if actor is null then raise exception 'Authentication required' using errcode='42501'; end if;
 if not (private.has_org_role(p_organization_id,array['owner','admin']::public.membership_role[])
         or private.has_org_permission(p_organization_id,'finance.manage')) then
  raise exception 'Finance management permission required' using errcode='42501';
 end if;
 insert into public.organization_card_program_settings(organization_id,card_program_mode,provider_status,provider_name,configured_by,configured_at,updated_at)
 values(p_organization_id,'existing_company_cards','provider_required',null,actor,now(),now())
 on conflict(organization_id) do update set
  card_program_mode='existing_company_cards',
  provider_status=case when public.organization_card_program_settings.provider_status='connected' then 'connected' else 'provider_required' end,
  provider_name=case when public.organization_card_program_settings.provider_status='connected' then public.organization_card_program_settings.provider_name else null end,
  configured_by=actor,configured_at=now(),updated_at=now();
 insert into public.audit_events(organization_id,actor_id,event_type,target_type,target_id,after_data,outcome)
 values(p_organization_id,actor,'company_card_program_selected','organization_card_program_settings',p_organization_id::text,
 jsonb_build_object('card_program_mode','existing_company_cards','provider_status','provider_required'),'success');
end;
$$;
revoke all on function private.choose_existing_company_cards(uuid) from public,anon;
grant execute on function private.choose_existing_company_cards(uuid) to authenticated;

create or replace function public.choose_existing_company_cards(p_organization_id uuid)
returns void language plpgsql security invoker set search_path=''
as $$ begin perform private.choose_existing_company_cards(p_organization_id); end $$;

alter function public.employee_submit_expense_report(uuid) security invoker;
alter function public.hr_submit_expense_reimbursement(uuid,text) security invoker;
alter function public.manager_decide_expense(uuid,text,text) security invoker;

create or replace function private.assign_organization_license(p_organization_id uuid,p_membership_id uuid)
returns uuid language plpgsql security definer set search_path=''
as $$
declare
 v_actor uuid := (select auth.uid());
 v_subscription public.organization_subscriptions%rowtype;
 v_membership public.organization_memberships%rowtype;
 v_assignment_id uuid;
 v_used integer;
 v_unlimited boolean:=false;
 v_school boolean:=false;
begin
 if v_actor is null or not private.has_org_role(p_organization_id,array['owner'::public.membership_role,'admin'::public.membership_role]) then
  raise exception 'Not authorized to assign organization licenses.' using errcode='42501';
 end if;
 select * into v_subscription from public.organization_subscriptions where organization_id=p_organization_id for update;
 if not found or v_subscription.status not in ('trialing','active') then raise exception 'The organization does not have an active subscription.'; end if;
 select coalesce((features->>'unlimited_seats')::boolean,false) into v_unlimited from public.subscription_plans where id=v_subscription.plan_id;
 select exists(select 1 from public.subscription_plans p where p.id=v_subscription.plan_id and p.code='school') into v_school;
 if v_school and not private.ulw_school_is_verified(p_organization_id) then raise exception 'School verification is required before unlimited seats can be assigned.' using errcode='42501'; end if;
 select * into v_membership from public.organization_memberships where id=p_membership_id and organization_id=p_organization_id and active=true for update;
 if not found then raise exception 'An active organization membership is required.'; end if;
 if v_school and v_membership.role not in ('student'::public.membership_role,'employee'::public.membership_role,'counselor'::public.membership_role,'admin'::public.membership_role,'owner'::public.membership_role) then raise exception 'This membership role is not eligible for a school seat.'; end if;
 select id into v_assignment_id from public.organization_license_assignments where organization_id=p_organization_id and membership_id=p_membership_id and status='assigned';
 if v_assignment_id is not null then return v_assignment_id; end if;
 if not v_unlimited then
  select count(*)::integer into v_used from public.organization_license_assignments where organization_id=p_organization_id and status='assigned';
  if v_used>=v_subscription.included_seats+v_subscription.additional_seats then raise exception 'No available organization licenses.'; end if;
 end if;
 update public.organization_license_assignments set status='assigned',assigned_at=now(),released_at=null,assigned_by=v_actor,released_by=null,release_reason=null,updated_at=now()
 where id=(select id from public.organization_license_assignments where organization_id=p_organization_id and membership_id=p_membership_id and status='released' order by released_at desc nulls last,created_at desc limit 1) returning id into v_assignment_id;
 if v_assignment_id is null then
  insert into public.organization_license_assignments(organization_id,membership_id,user_id,status,assigned_by) values(p_organization_id,p_membership_id,v_membership.user_id,'assigned',v_actor) returning id into v_assignment_id;
 end if;
 insert into public.audit_events(organization_id,actor_id,event_type,target_type,target_id,after_data,outcome)
 values(p_organization_id,v_actor,'organization_license.assigned','organization_license_assignment',v_assignment_id::text,
 jsonb_build_object('membership_id',p_membership_id,'user_id',v_membership.user_id,'unlimited_school_seats',v_unlimited),'success');
 return v_assignment_id;
end;
$$;
revoke all on function private.assign_organization_license(uuid,uuid) from public,anon;
grant execute on function private.assign_organization_license(uuid,uuid) to authenticated;
create or replace function public.assign_organization_license(p_organization_id uuid,p_membership_id uuid)
returns uuid language plpgsql security invoker set search_path=''
as $$ begin return private.assign_organization_license(p_organization_id,p_membership_id); end $$;

create or replace function private.school_adjust_lunch_balance(p_organization_id uuid,p_student_user_id uuid,p_amount numeric,p_description text,p_reference text default null)
returns uuid language plpgsql security definer set search_path=''
as $$
declare v_account public.school_lunch_accounts%rowtype; v_tx uuid;
begin
 if p_amount is null or p_amount=0 or length(trim(coalesce(p_description,'')))=0 then raise exception 'A non-zero amount and description are required.'; end if;
 if not private.ulw_school_is_admin(p_organization_id) then raise exception 'Verified school administrator permission required.' using errcode='42501'; end if;
 if not exists(select 1 from public.organization_memberships m where m.organization_id=p_organization_id and m.user_id=p_student_user_id and m.role='student'::public.membership_role and m.active=true) then raise exception 'Active student membership required.'; end if;
 insert into public.school_lunch_accounts(organization_id,student_user_id) values(p_organization_id,p_student_user_id) on conflict(organization_id,student_user_id) do nothing;
 select * into v_account from public.school_lunch_accounts where organization_id=p_organization_id and student_user_id=p_student_user_id for update;
 if v_account.balance+p_amount<0 then raise exception 'Lunch balance cannot become negative.'; end if;
 update public.school_lunch_accounts set balance=balance+p_amount,updated_at=now() where id=v_account.id;
 insert into public.school_lunch_transactions(organization_id,account_id,student_user_id,amount,currency,transaction_type,description,reference,actor_user_id)
 values(p_organization_id,v_account.id,p_student_user_id,p_amount,v_account.currency,case when p_amount>0 then 'credit' else 'debit' end,trim(p_description),nullif(trim(p_reference),''),(select auth.uid())) returning id into v_tx;
 insert into public.audit_events(organization_id,actor_id,event_type,target_type,target_id,after_data,outcome)
 values(p_organization_id,(select auth.uid()),'school.lunch_balance.adjusted','school_lunch_account',v_account.id::text,
 jsonb_build_object('student_user_id',p_student_user_id,'amount',p_amount,'transaction_id',v_tx),'success');
 return v_tx;
end;
$$;
revoke all on function private.school_adjust_lunch_balance(uuid,uuid,numeric,text,text) from public,anon;
grant execute on function private.school_adjust_lunch_balance(uuid,uuid,numeric,text,text) to authenticated;
create or replace function public.school_adjust_lunch_balance(p_organization_id uuid,p_student_user_id uuid,p_amount numeric,p_description text,p_reference text default null)
returns uuid language plpgsql security invoker set search_path=''
as $$ begin return private.school_adjust_lunch_balance(p_organization_id,p_student_user_id,p_amount,p_description,p_reference); end $$;

commit;