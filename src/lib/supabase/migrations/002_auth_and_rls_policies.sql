-- UnionLinkWare Milestone 2: authenticated access and organization-scoped RLS.
-- Apply after 001_initial_schema.sql in a development Supabase project.
-- This migration deliberately does not create a public organization-admin bootstrap path.

-- Move sensitive employee data out of the general directory profile table.
create table public.employee_private_details (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  birthday date,
  emergency_contact_name text,
  emergency_contact_phone text,
  updated_at timestamptz not null default now()
);

insert into public.employee_private_details (user_id, birthday, emergency_contact_name, emergency_contact_phone)
select id, birthday, emergency_contact_name, emergency_contact_phone
from public.profiles
where birthday is not null or emergency_contact_name is not null or emergency_contact_phone is not null
on conflict (user_id) do nothing;

alter table public.profiles drop column birthday;
alter table public.profiles drop column emergency_contact_name;
alter table public.profiles drop column emergency_contact_phone;

-- Create a basic profile when a new Auth user is registered.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, work_email)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- SECURITY DEFINER helpers avoid recursive membership-policy evaluation.
create or replace function public.is_org_member(target_org uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.organization_memberships m
    where m.organization_id = target_org and m.user_id = (select auth.uid()) and m.active = true
  );
$$;

create or replace function public.has_org_role(target_org uuid, allowed_roles public.membership_role[])
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.organization_memberships m
    where m.organization_id = target_org and m.user_id = (select auth.uid())
      and m.active = true and m.role = any(allowed_roles)
  );
$$;

revoke all on function public.is_org_member(uuid) from public;
grant execute on function public.is_org_member(uuid) to authenticated;
revoke all on function public.has_org_role(uuid, public.membership_role[]) from public;
grant execute on function public.has_org_role(uuid, public.membership_role[]) to authenticated;

-- Profiles: users can see their own profile; coworkers can see basic directory fields.
drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
drop policy if exists "profiles_select_org_members" on public.profiles;
create policy "profiles_select_own" on public.profiles
for select to authenticated using (id = (select auth.uid()));
create policy "profiles_select_org_members" on public.profiles
for select to authenticated using (
  exists (
    select 1 from public.organization_memberships mine
    join public.organization_memberships theirs on theirs.organization_id = mine.organization_id
    where mine.user_id = (select auth.uid()) and mine.active = true
      and theirs.user_id = profiles.id and theirs.active = true
  )
);
create policy "profiles_update_own" on public.profiles
for update to authenticated using (id = (select auth.uid()))
with check (id = (select auth.uid()));

-- Private details: only the employee and organization owners/admins can read.
alter table public.employee_private_details enable row level security;
create policy "private_details_select_self" on public.employee_private_details
for select to authenticated using (user_id = (select auth.uid()));
create policy "private_details_select_org_admin" on public.employee_private_details
for select to authenticated using (
  exists (
    select 1 from public.organization_memberships target
    where target.user_id = employee_private_details.user_id and target.active = true
      and public.has_org_role(target.organization_id, array['owner','admin']::public.membership_role[])
  )
);
create policy "private_details_update_self" on public.employee_private_details
for update to authenticated using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

-- Organizations and memberships.
create policy "organizations_select_member" on public.organizations
for select to authenticated using (public.is_org_member(id));
create policy "memberships_select_org_member" on public.organization_memberships
for select to authenticated using (public.is_org_member(organization_id));
create policy "memberships_admin_manage" on public.organization_memberships
for all to authenticated
using (public.has_org_role(organization_id, array['owner','admin']::public.membership_role[]))
with check (public.has_org_role(organization_id, array['owner','admin']::public.membership_role[]));

-- Approval requests: requester and organization admins/managers can read.
create policy "approvals_select_scoped" on public.approval_requests
for select to authenticated using (
  requester_id = (select auth.uid()) or
  public.has_org_role(organization_id, array['owner','admin','manager']::public.membership_role[])
);
create policy "approvals_requester_create" on public.approval_requests
for insert to authenticated with check (
  requester_id = (select auth.uid()) and public.is_org_member(organization_id)
);
create policy "approvals_admin_decide" on public.approval_requests
for update to authenticated using (
  public.has_org_role(organization_id, array['owner','admin','manager']::public.membership_role[])
) with check (
  public.has_org_role(organization_id, array['owner','admin','manager']::public.membership_role[])
);

-- Financial data: only owners/admins can read at this stage. Writes must go through
-- trusted server-side payment workflows, never directly from a browser client.
create policy "financial_transactions_admin_read" on public.financial_transactions
for select to authenticated using (
  public.has_org_role(organization_id, array['owner','admin']::public.membership_role[])
);

-- Audit events are visible to owners/admins. No client insert/update/delete policies:
-- trusted server-side workflows will append immutable events in a later milestone.
create policy "audit_events_admin_read" on public.audit_events
for select to authenticated using (
  organization_id is not null and
  public.has_org_role(organization_id, array['owner','admin']::public.membership_role[])
);

-- No client policies grant organization creation, arbitrary role elevation,
-- private-detail insertion, transaction writes, or audit-log mutation.
