-- Move organization authorization helpers out of the exposed public API.
-- Existing RLS policies follow the functions when PostgreSQL moves them.
begin;
alter function public.has_org_role(uuid, public.membership_role[]) set schema private;
alter function public.is_org_member(uuid) set schema private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;
revoke all on function private.has_org_role(uuid, public.membership_role[]) from public, anon;
grant execute on function private.has_org_role(uuid, public.membership_role[]) to authenticated;
revoke all on function private.is_org_member(uuid) from public, anon;
grant execute on function private.is_org_member(uuid) to authenticated;

create or replace function public.assign_organization_license(p_organization_id uuid,p_membership_id uuid)
returns uuid language plpgsql security definer set search_path to ''
as $function$
declare
 v_actor uuid := (select auth.uid());
 v_subscription public.organization_subscriptions%rowtype;
 v_membership public.organization_memberships%rowtype;
 v_assignment_id uuid;
 v_used integer;
begin
 if v_actor is null or not private.has_org_role(p_organization_id,array['owner'::public.membership_role,'admin'::public.membership_role]) then
  raise exception 'Not authorized to assign organization licenses.';
 end if;
 select * into v_subscription from public.organization_subscriptions where organization_id=p_organization_id for update;
 if not found or v_subscription.status not in ('trialing','active') then raise exception 'The organization does not have an active subscription.'; end if;
 select * into v_membership from public.organization_memberships where id=p_membership_id and organization_id=p_organization_id and active=true for update;
 if not found then raise exception 'An active organization membership is required.'; end if;
 select id into v_assignment_id from public.organization_license_assignments where organization_id=p_organization_id and membership_id=p_membership_id and status='assigned';
 if v_assignment_id is not null then return v_assignment_id; end if;
 select count(*)::integer into v_used from public.organization_license_assignments where organization_id=p_organization_id and status='assigned';
 if v_used >= v_subscription.included_seats+v_subscription.additional_seats then raise exception 'No available organization licenses. Purchase additional seats or release an assigned seat.'; end if;
 update public.organization_license_assignments set status='assigned',assigned_at=now(),released_at=null,assigned_by=v_actor,released_by=null,release_reason=null,updated_at=now()
 where id=(select id from public.organization_license_assignments where organization_id=p_organization_id and membership_id=p_membership_id and status='released' order by released_at desc nulls last,created_at desc limit 1) returning id into v_assignment_id;
 if v_assignment_id is null then
  insert into public.organization_license_assignments(organization_id,membership_id,user_id,status,assigned_by) values(p_organization_id,p_membership_id,v_membership.user_id,'assigned',v_actor) returning id into v_assignment_id;
 end if;
 insert into public.audit_events(organization_id,actor_id,event_type,target_type,target_id,after_data,outcome)
 values(p_organization_id,v_actor,'organization_license.assigned','organization_license_assignment',v_assignment_id::text,jsonb_build_object('membership_id',p_membership_id,'user_id',v_membership.user_id),'success');
 return v_assignment_id;
end;
$function$;

create or replace function public.release_organization_license(p_organization_id uuid,p_membership_id uuid,p_reason text default null)
returns boolean language plpgsql security definer set search_path to ''
as $function$
declare
 v_actor uuid := (select auth.uid());
 v_assignment_id uuid;
begin
 if v_actor is null or not private.has_org_role(p_organization_id,array['owner'::public.membership_role,'admin'::public.membership_role]) then raise exception 'Not authorized to release organization licenses.'; end if;
 perform 1 from public.organization_subscriptions where organization_id=p_organization_id for update;
 update public.organization_license_assignments set status='released',released_at=now(),released_by=v_actor,release_reason=nullif(trim(p_reason),''),updated_at=now()
 where organization_id=p_organization_id and membership_id=p_membership_id and status='assigned' returning id into v_assignment_id;
 if v_assignment_id is null then return false; end if;
 insert into public.audit_events(organization_id,actor_id,event_type,target_type,target_id,after_data,outcome)
 values(p_organization_id,v_actor,'organization_license.released','organization_license_assignment',v_assignment_id::text,jsonb_build_object('membership_id',p_membership_id,'reason',nullif(trim(p_reason),'')),'success');
 return true;
end;
$function$;
revoke all on function public.assign_organization_license(uuid,uuid) from public,anon,authenticated;
revoke all on function public.release_organization_license(uuid,uuid,text) from public,anon,authenticated;
commit;
