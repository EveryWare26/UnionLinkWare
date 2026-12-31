-- Explicit, organization-scoped travel permissions. No role receives approval automatically.
begin;
create table if not exists public.organization_permissions (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.organizations(id) on delete cascade,
 user_id uuid not null references public.profiles(id) on delete cascade,
 permission_key text not null check(permission_key in ('travel.approve','travel.manage')),
 granted_by uuid not null references public.profiles(id) on delete restrict,
 created_at timestamptz not null default now(),
 unique(organization_id,user_id,permission_key)
);
create index if not exists organization_permissions_user_org_idx on public.organization_permissions(organization_id,user_id);
alter table public.organization_permissions enable row level security;
create or replace function private.has_org_permission(p_organization_id uuid,p_permission_key text)
returns boolean language sql stable security definer set search_path to ''
as $f$
 select exists(select 1 from public.organization_permissions p join public.organization_memberships m
 on m.organization_id=p.organization_id and m.user_id=p.user_id and m.active=true
 where p.organization_id=p_organization_id and p.user_id=(select auth.uid()) and p.permission_key=p_permission_key);
$f$;
revoke all on function private.has_org_permission(uuid,text) from public,anon;
grant execute on function private.has_org_permission(uuid,text) to authenticated;
drop policy if exists organization_permissions_read_scoped on public.organization_permissions;
create policy organization_permissions_read_scoped on public.organization_permissions for select to authenticated
using(user_id=(select auth.uid()) or private.has_org_role(organization_id,array['owner','admin']::public.membership_role[]));
revoke all on public.organization_permissions from anon,authenticated;
grant select on public.organization_permissions to authenticated;
create or replace function public.set_organization_permission(p_organization_id uuid,p_user_id uuid,p_permission_key text,p_granted boolean)
returns boolean language plpgsql security definer set search_path to ''
as $f$
declare v_actor uuid:=(select auth.uid()); v_rows integer:=0;
begin
 if v_actor is null or not private.has_org_role(p_organization_id,array['owner','admin']::public.membership_role[]) then raise exception 'Only an organization Owner or Admin can manage delegated permissions.'; end if;
 if p_permission_key is null or p_permission_key not in ('travel.approve','travel.manage') then raise exception 'Unsupported organization permission.'; end if;
 if not exists(select 1 from public.organization_memberships where organization_id=p_organization_id and user_id=p_user_id and active=true) then raise exception 'An active organization member is required.'; end if;
 if p_granted then
  insert into public.organization_permissions(organization_id,user_id,permission_key,granted_by) values(p_organization_id,p_user_id,p_permission_key,v_actor)
  on conflict(organization_id,user_id,permission_key) do nothing;
  get diagnostics v_rows=row_count;
 else
  delete from public.organization_permissions where organization_id=p_organization_id and user_id=p_user_id and permission_key=p_permission_key;
  get diagnostics v_rows=row_count;
 end if;
 if v_rows>0 then
  insert into public.audit_events(organization_id,actor_id,event_type,target_type,target_id,after_data,outcome)
  values(p_organization_id,v_actor,case when p_granted then 'organization_permission.granted' else 'organization_permission.revoked' end,
  'organization_permission',p_user_id::text||':'||p_permission_key,
  jsonb_build_object('user_id',p_user_id,'permission_key',p_permission_key,'granted',p_granted),'success');
 end if;
 return v_rows>0;
end;
$f$;
revoke all on function public.set_organization_permission(uuid,uuid,text,boolean) from public,anon;
grant execute on function public.set_organization_permission(uuid,uuid,text,boolean) to authenticated;
drop policy if exists travel_change_requests_admin_update on public.travel_change_requests;
create policy travel_change_requests_admin_update on public.travel_change_requests for update to authenticated
using(private.has_org_permission(organization_id,'travel.approve'))
with check(private.has_org_permission(organization_id,'travel.approve'));
drop policy if exists travel_change_requests_select_scoped on public.travel_change_requests;
create policy travel_change_requests_select_scoped on public.travel_change_requests for select to authenticated
using(requester_id=(select auth.uid()) or traveler_user_id=(select auth.uid())
or private.has_org_permission(organization_id,'travel.approve')
or private.has_org_role(organization_id,array['owner','admin']::public.membership_role[]));
revoke update on public.travel_change_requests from authenticated;
create or replace function public.decide_travel_change_request(p_request_id uuid,p_decision text,p_decision_note text default null)
returns boolean language plpgsql security definer set search_path to ''
as $f$
declare v_actor uuid:=(select auth.uid()); v_request public.travel_change_requests%rowtype;
begin
 if v_actor is null then raise exception 'You must be signed in.'; end if;
 if p_decision not in ('approved','denied','needs_clarification') then raise exception 'Invalid travel request decision.'; end if;
 if p_decision in ('denied','needs_clarification') and nullif(trim(coalesce(p_decision_note,'')),'') is null then raise exception 'A decision note is required for this decision.'; end if;
 select * into v_request from public.travel_change_requests where id=p_request_id for update;
 if not found then raise exception 'Travel request not found.'; end if;
 if not private.has_org_permission(v_request.organization_id,'travel.approve') then raise exception 'You do not have the delegated travel approval permission.'; end if;
 if v_request.status<>'pending' then raise exception 'This request has already been handled or is no longer available.'; end if;
 update public.travel_change_requests set status=p_decision,decided_by=v_actor,decided_at=now(),
 decision_note=nullif(trim(coalesce(p_decision_note,'')),''),updated_at=now() where id=p_request_id;
 insert into public.audit_events(organization_id,actor_id,event_type,target_type,target_id,before_data,after_data,outcome)
 values(v_request.organization_id,v_actor,'travel_change_request.decided','travel_change_request',v_request.id::text,
 jsonb_build_object('status',v_request.status),jsonb_build_object('status',p_decision,'decision_note',nullif(trim(coalesce(p_decision_note,'')),'')),'success');
 return true;
end;
$f$;
revoke all on function public.decide_travel_change_request(uuid,text,text) from public,anon;
grant execute on function public.decide_travel_change_request(uuid,text,text) to authenticated;
commit;
