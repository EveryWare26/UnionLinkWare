-- UnionLinkWare Milestone 4: restrict direct membership updates.
-- Review and test in a development Supabase project before applying anywhere else.
--
-- The previous memberships_admin_manage FOR ALL policy allowed any admin to
-- update any membership row, including assigning elevated roles through the
-- Supabase API without going through the guarded server actions.

-- Remove client-facing privileges that bypass row-level security or are not
-- required by the application. TRUNCATE is not governed by RLS; TRIGGER and
-- REFERENCES are also unnecessary for anon/authenticated clients.
-- Revoke from PUBLIC as well because PUBLIC privileges are inherited by both
-- anon and authenticated roles.
revoke maintain, truncate, trigger, references
on all tables in schema public
from public, anon, authenticated;

-- Prevent the same unnecessary privileges from being assigned to future
-- tables created by Supabase's public-schema table creator.
alter default privileges for role supabase_admin
in schema public
revoke maintain, truncate, trigger, references on tables
from anon, authenticated;

-- Trigger functions should not be directly callable by client roles.
-- Their existing triggers remain attached and continue to invoke them.
revoke execute on function public.handle_new_user()
from public, anon, authenticated;

revoke execute on function public.set_organizations_updated_at()
from public, anon, authenticated;

-- Prevent client roles from receiving EXECUTE on future public-schema
-- functions created by supabase_admin.
alter default privileges for role supabase_admin
in schema public
revoke execute on functions
from public, anon, authenticated;

create or replace function public.can_manage_membership(
  target_org uuid,
  target_user uuid,
  target_role public.membership_role
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.organization_memberships actor
    where actor.organization_id = target_org
      and actor.user_id = (select auth.uid())
      and actor.active = true
      and target_user <> (select auth.uid())
      and target_role <> 'owner'::public.membership_role
      and (
        actor.role = 'owner'::public.membership_role
        or (
          actor.role = 'admin'::public.membership_role
          and target_role not in (
            'owner'::public.membership_role,
            'admin'::public.membership_role
          )
        )
      )
  );
$$;

revoke all on function public.can_manage_membership(
  uuid, uuid, public.membership_role
) from public;
grant execute on function public.can_manage_membership(
  uuid, uuid, public.membership_role
) to authenticated;

drop policy if exists "memberships_admin_manage"
on public.organization_memberships;

drop policy if exists "memberships_admin_update_scoped"
on public.organization_memberships;

create policy "memberships_admin_update_scoped"
on public.organization_memberships
for update
to authenticated
using (
  public.can_manage_membership(
    organization_id,
    user_id,
    role
  )
)
with check (
  public.can_manage_membership(
    organization_id,
    user_id,
    role
  )
);

-- Client-side role changes may update only these operational columns.
-- Identity and organization-scope columns remain immutable to authenticated
-- clients; trusted service-role workflows can still manage invitations.
revoke update on table public.organization_memberships from authenticated;
grant update (role, active, department)
on table public.organization_memberships
to authenticated;


-- Approval decisions: prevent managers/admins from rewriting the request,
-- moving it to another organization, changing its requester, or approving
-- their own request. Only decision fields are writable from authenticated clients.
drop policy if exists "approvals_admin_decide"
on public.approval_requests;

drop policy if exists "approvals_admin_decide_pending"
on public.approval_requests;

create policy "approvals_admin_decide_pending"
on public.approval_requests
for update
to authenticated
using (
  requester_id <> (select auth.uid())
  and status = 'pending'::public.approval_status
  and public.has_org_role(
    organization_id,
    array['owner','admin','manager']::public.membership_role[]
  )
)
with check (
  requester_id <> (select auth.uid())
  and decided_by = (select auth.uid())
  and status in (
    'approved'::public.approval_status,
    'denied'::public.approval_status,
    'needs_clarification'::public.approval_status
  )
  and public.has_org_role(
    organization_id,
    array['owner','admin','manager']::public.membership_role[]
  )
);

revoke update on table public.approval_requests from authenticated;
grant update (status, decided_by, decision_note, decided_at)
on table public.approval_requests
to authenticated;


-- Reporting relationships and departments: split broad ALL policies
-- Preserve organization-member reads, but make management operations explicit.
-- Active reporting relationships must reference active members in the same
-- organization; inactive relationships may be retained during offboarding.
drop policy if exists "reporting_admin_manage"
on public.employee_reporting_relationships;

drop policy if exists "reporting_admin_insert"
on public.employee_reporting_relationships;

drop policy if exists "reporting_admin_update"
on public.employee_reporting_relationships;

drop policy if exists "reporting_admin_delete"
on public.employee_reporting_relationships;

create policy "reporting_admin_insert"
on public.employee_reporting_relationships
for insert
to authenticated
with check (
  public.has_org_role(
    organization_id,
    array['owner','admin']::public.membership_role[]
  )
  and exists (
    select 1
    from public.organization_memberships employee_membership
    where employee_membership.organization_id = employee_reporting_relationships.organization_id
      and employee_membership.user_id = employee_reporting_relationships.employee_user_id
      and employee_membership.active = true
  )
  and exists (
    select 1
    from public.organization_memberships manager_membership
    where manager_membership.organization_id = employee_reporting_relationships.organization_id
      and manager_membership.user_id = employee_reporting_relationships.manager_user_id
      and manager_membership.active = true
  )
  and (
    department_id is null
    or exists (
      select 1
      from public.organization_departments department
      where department.id = employee_reporting_relationships.department_id
        and department.organization_id = employee_reporting_relationships.organization_id
        and department.active = true
    )
  )
);

create policy "reporting_admin_update"
on public.employee_reporting_relationships
for update
to authenticated
using (
  public.has_org_role(
    organization_id,
    array['owner','admin']::public.membership_role[]
  )
)
with check (
  public.has_org_role(
    organization_id,
    array['owner','admin']::public.membership_role[]
  )
  and (
    active = false
    or (
      exists (
        select 1
        from public.organization_memberships employee_membership
        where employee_membership.organization_id = employee_reporting_relationships.organization_id
          and employee_membership.user_id = employee_reporting_relationships.employee_user_id
          and employee_membership.active = true
      )
      and exists (
        select 1
        from public.organization_memberships manager_membership
        where manager_membership.organization_id = employee_reporting_relationships.organization_id
          and manager_membership.user_id = employee_reporting_relationships.manager_user_id
          and manager_membership.active = true
      )
      and (
        department_id is null
        or exists (
          select 1
          from public.organization_departments department
          where department.id = employee_reporting_relationships.department_id
            and department.organization_id = employee_reporting_relationships.organization_id
            and department.active = true
        )
      )
    )
  )
);

create policy "reporting_admin_delete"
on public.employee_reporting_relationships
for delete
to authenticated
using (
  public.has_org_role(
    organization_id,
    array['owner','admin']::public.membership_role[]
  )
);

drop policy if exists "departments_admin_manage"
on public.organization_departments;

drop policy if exists "departments_admin_insert"
on public.organization_departments;

drop policy if exists "departments_admin_update"
on public.organization_departments;

drop policy if exists "departments_admin_delete"
on public.organization_departments;

create policy "departments_admin_insert"
on public.organization_departments
for insert
to authenticated
with check (
  public.has_org_role(
    organization_id,
    array['owner','admin']::public.membership_role[]
  )
  and (
    department_head_user_id is null
    or exists (
      select 1
      from public.organization_memberships head_membership
      where head_membership.organization_id = organization_departments.organization_id
        and head_membership.user_id = organization_departments.department_head_user_id
        and head_membership.active = true
    )
  )
);

create policy "departments_admin_update"
on public.organization_departments
for update
to authenticated
using (
  public.has_org_role(
    organization_id,
    array['owner','admin']::public.membership_role[]
  )
)
with check (
  public.has_org_role(
    organization_id,
    array['owner','admin']::public.membership_role[]
  )
  and (
    department_head_user_id is null
    or exists (
      select 1
      from public.organization_memberships head_membership
      where head_membership.organization_id = organization_departments.organization_id
        and head_membership.user_id = organization_departments.department_head_user_id
        and head_membership.active = true
    )
  )
);

create policy "departments_admin_delete"
on public.organization_departments
for delete
to authenticated
using (
  public.has_org_role(
    organization_id,
    array['owner','admin']::public.membership_role[]
  )
);


-- Tighten column-level grants for reporting and department tables.
-- Table-level REVOKE does not remove separately granted column privileges.
-- Remove client REFERENCES grants on every column.
revoke references (
  id, organization_id, employee_user_id, manager_user_id,
  department_id, active, created_by, created_at, updated_at
)
on table public.employee_reporting_relationships
from anon, authenticated;

revoke references (
  id, organization_id, name, description, department_head_user_id,
  active, created_by, created_at, updated_at
)
on table public.organization_departments
from anon, authenticated;

-- Reporting inserts may set relationship participants and department, but
-- cannot choose record identity, timestamps, active state, or organization
-- creator metadata beyond the authenticated creator field.
revoke insert on table public.employee_reporting_relationships
from authenticated;
revoke insert (
  id, organization_id, employee_user_id, manager_user_id,
  department_id, active, created_by, created_at, updated_at
)
on table public.employee_reporting_relationships
from authenticated;
grant insert (
  organization_id, employee_user_id, manager_user_id,
  department_id, created_by
)
on table public.employee_reporting_relationships
to authenticated;

-- Reporting updates may change participants, department, active state, and
-- update timestamp. Organization, creator, ID, and creation time are immutable.
revoke update on table public.employee_reporting_relationships
from authenticated;
revoke update (
  id, organization_id, employee_user_id, manager_user_id,
  department_id, active, created_by, created_at, updated_at
)
on table public.employee_reporting_relationships
from authenticated;
grant update (
  employee_user_id, manager_user_id, department_id, active, updated_at
)
on table public.employee_reporting_relationships
to authenticated;

-- Department creation cannot set IDs, timestamps, department head, or active
-- status; those values are managed by defaults and separate admin actions.
revoke insert on table public.organization_departments
from authenticated;
revoke insert (
  id, organization_id, name, description, department_head_user_id,
  active, created_by, created_at, updated_at
)
on table public.organization_departments
from authenticated;
grant insert (
  organization_id, name, description, created_by
)
on table public.organization_departments
to authenticated;

-- Department updates are limited to operational fields. Organization scope,
-- creator identity, record ID, and creation timestamp cannot be changed.
revoke update on table public.organization_departments
from authenticated;
revoke update (
  id, organization_id, name, description, department_head_user_id,
  active, created_by, created_at, updated_at
)
on table public.organization_departments
from authenticated;
grant update (
  name, description, department_head_user_id, active, updated_at
)
on table public.organization_departments
to authenticated;
