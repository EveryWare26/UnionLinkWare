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
  and created_by = (select auth.uid())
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

-- Reporting rows are retained as audit history; client-side deletion is disabled.
drop policy if exists "reporting_admin_delete"
on public.employee_reporting_relationships;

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
  and created_by = (select auth.uid())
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


-- Add the history columns before column-level grants reference them.
alter table public.employee_reporting_relationships
  add column if not exists employee_name_snapshot text,
  add column if not exists manager_name_snapshot text,
  add column if not exists department_name_snapshot text,
  add column if not exists ended_at timestamptz;

-- Tighten column-level grants for reporting and department tables.
-- Table-level REVOKE does not remove separately granted column privileges.
-- Remove client REFERENCES grants on every column.
revoke references (
  id, organization_id, employee_user_id, manager_user_id,
  department_id, active, created_by, created_at, updated_at,
  employee_name_snapshot, manager_name_snapshot,
  department_name_snapshot, ended_at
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
  employee_user_id, manager_user_id, department_id, active, ended_at, updated_at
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


-- Preserve reporting history while allowing one live assignment per employee.
-- The existing uniqueness is a table constraint, so drop the constraint
-- (which also drops its backing index) before creating the active-only index.
alter table public.employee_reporting_relationships
drop constraint if exists reporting_employee_unique;

drop index if exists public.reporting_employee_unique;
create unique index if not exists reporting_employee_active_unique
on public.employee_reporting_relationships (organization_id, employee_user_id)
where active = true;

-- Retain department names in reporting history. If a department is hard-deleted,
-- the FK clears only department_id while department_name_snapshot remains.
alter table public.employee_reporting_relationships
drop constraint if exists reporting_department_same_org;

alter table public.employee_reporting_relationships
add constraint reporting_department_same_org
foreign key (department_id, organization_id)
references public.organization_departments (id, organization_id)
on delete set null (department_id)
deferrable initially deferred;

-- Keep historical manager IDs when available, but do not let deleting a former
-- manager erase their employee's retained reporting history.
alter table public.employee_reporting_relationships
  alter column manager_user_id drop not null;

alter table public.employee_reporting_relationships
  drop constraint if exists employee_reporting_relationships_manager_user_id_fkey;

alter table public.employee_reporting_relationships
  add constraint employee_reporting_relationships_manager_user_id_fkey
  foreign key (manager_user_id)
  references public.profiles(id)
  on delete set null;

alter table public.employee_reporting_relationships
  drop constraint if exists reporting_employee_not_manager;

alter table public.employee_reporting_relationships
  add constraint reporting_employee_not_manager
  check (manager_user_id is null or employee_user_id <> manager_user_id);

alter table public.employee_reporting_relationships
  drop constraint if exists reporting_active_requires_manager;

alter table public.employee_reporting_relationships
  add constraint reporting_active_requires_manager
  check (active = false or manager_user_id is not null);

-- Persist names in each relationship so history remains readable even
-- after a manager, employee, or department is no longer active.
alter table public.employee_reporting_relationships
  add column if not exists employee_name_snapshot text,
  add column if not exists manager_name_snapshot text,
  add column if not exists department_name_snapshot text;

alter table public.employee_reporting_relationships
  add column if not exists ended_at timestamptz;

update public.employee_reporting_relationships
set ended_at = coalesce(updated_at, created_at, now())
where active = false and ended_at is null;

alter table public.employee_reporting_relationships
  add constraint reporting_history_end_state_check
  check (
    (active = true and ended_at is null)
    or (active = false and ended_at is not null)
  );

-- Backfill existing history before immutability is enabled.
update public.employee_reporting_relationships r
set
  employee_name_snapshot = coalesce(
    r.employee_name_snapshot,
    (select p.full_name from public.profiles p where p.id = r.employee_user_id)
  ),
  manager_name_snapshot = coalesce(
    r.manager_name_snapshot,
    (select p.full_name from public.profiles p where p.id = r.manager_user_id)
  ),
  department_name_snapshot = coalesce(
    r.department_name_snapshot,
    (select d.name
     from public.organization_departments d
     where d.id = r.department_id
       and d.organization_id = r.organization_id)
  );

-- The profile foreign keys guarantee both names exist; enforce that
-- every historical relationship has its employee and manager snapshots.
alter table public.employee_reporting_relationships
  alter column employee_name_snapshot set not null,
  alter column manager_name_snapshot set not null;

-- Populate snapshots for every newly created relationship from authoritative
-- organization records; clients cannot supply or rewrite these values.
create or replace function public.set_reporting_history_snapshots()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  select p.full_name into new.employee_name_snapshot
  from public.profiles p
  where p.id = new.employee_user_id;

  select p.full_name into new.manager_name_snapshot
  from public.profiles p
  where p.id = new.manager_user_id;

  if new.department_id is not null then
    select d.name into new.department_name_snapshot
    from public.organization_departments d
    where d.id = new.department_id
      and d.organization_id = new.organization_id;
  else
    new.department_name_snapshot := null;
  end if;

  if new.employee_name_snapshot is null or new.manager_name_snapshot is null then
    raise exception 'Employee and manager names must be available to create reporting history';
  end if;

  return new;
end;
$$;

revoke all on function public.set_reporting_history_snapshots()
from public, anon, authenticated;

drop trigger if exists reporting_history_snapshot_insert
on public.employee_reporting_relationships;

create trigger reporting_history_snapshot_insert
before insert
on public.employee_reporting_relationships
for each row
execute function public.set_reporting_history_snapshots();

-- Enforce append-only reporting history at the database layer.
-- The only permitted update is archiving an active row without changing its
-- identity, employee, manager, department, organization, creator, or creation time.
create or replace function public.enforce_reporting_history_immutability()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    -- Permit referential cascades (for example, account/org deletion), but
    -- reject direct client/admin deletion of retained history.
    if pg_trigger_depth() > 1 then
      return old;
    end if;
    raise exception 'Reporting history cannot be deleted';
  end if;

  -- Allow nested referential actions (for example, SET NULL when a
  -- former manager or department is deleted). Direct client updates run at
  -- trigger depth 1 and remain subject to the immutability checks below.
  if pg_trigger_depth() > 1 then
    return new;
  end if;

  if old.active = false then
    raise exception 'Historical reporting relationships are immutable';
  end if;

  if new.active is distinct from false
     or old.ended_at is not null
     or new.ended_at is null
     or new.id is distinct from old.id
     or new.organization_id is distinct from old.organization_id
     or new.employee_user_id is distinct from old.employee_user_id
     or new.manager_user_id is distinct from old.manager_user_id
     or new.department_id is distinct from old.department_id
     or new.created_by is distinct from old.created_by
     or new.created_at is distinct from old.created_at
     or new.employee_name_snapshot is distinct from old.employee_name_snapshot
     or new.manager_name_snapshot is distinct from old.manager_name_snapshot
     or new.department_name_snapshot is distinct from old.department_name_snapshot then
    raise exception 'Only an active reporting relationship may be archived without changing its history';
  end if;

  return new;
end;
$$;

revoke all on function public.enforce_reporting_history_immutability()
from public, anon, authenticated;

drop trigger if exists reporting_history_immutability
on public.employee_reporting_relationships;

create trigger reporting_history_immutability
before update or delete
on public.employee_reporting_relationships
for each row
execute function public.enforce_reporting_history_immutability();

-- Offboarding is enforced at the database layer so every membership
-- deactivation archives live reporting assignments and clears department-head
-- pointers, regardless of which trusted application path changed membership.
create or replace function public.handle_membership_reporting_offboarding()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.active = true and new.active = false then
    update public.employee_reporting_relationships
    set active = false,
        ended_at = now(),
        updated_at = now()
    where organization_id = new.organization_id
      and active = true
      and (
        employee_user_id = new.user_id
        or manager_user_id = new.user_id
      );

    update public.organization_departments
    set department_head_user_id = null,
        updated_at = now()
    where organization_id = new.organization_id
      and department_head_user_id = new.user_id;
  end if;

  return new;
end;
$$;

revoke all on function public.handle_membership_reporting_offboarding()
from public, anon, authenticated;

drop trigger if exists membership_reporting_offboarding
on public.organization_memberships;

create trigger membership_reporting_offboarding
after update of active
on public.organization_memberships
for each row
when (old.active is distinct from new.active and new.active = false)
execute function public.handle_membership_reporting_offboarding();

-- Employees see their own history; managers see active direct reports;
-- owners/admins retain organization-wide visibility.
drop policy if exists "reporting_select_members"
on public.employee_reporting_relationships;
create policy "reporting_select_scoped"
on public.employee_reporting_relationships
for select to authenticated
using (
  employee_user_id = (select auth.uid())
  or (active = true and manager_user_id = (select auth.uid()))
  or public.has_org_role(
    organization_id,
    array['owner','admin']::public.membership_role[]
  )
);

-- Atomic reassignment: archive the prior row and insert a new active row.
create or replace function public.replace_reporting_relationship(
  target_relationship_id uuid,
  new_manager_user_id uuid,
  new_department_id uuid default null
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  old_relationship public.employee_reporting_relationships%rowtype;
  new_relationship_id uuid;
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication required';
  end if;

  select * into old_relationship
  from public.employee_reporting_relationships
  where id = target_relationship_id and active = true
  for update;

  if not found then
    raise exception 'Active reporting relationship not found';
  end if;

  if not public.has_org_role(
    old_relationship.organization_id,
    array['owner','admin']::public.membership_role[]
  ) then
    raise exception 'Not authorized to change reporting relationships';
  end if;

  if new_manager_user_id is null
     or new_manager_user_id = old_relationship.employee_user_id then
    raise exception 'Choose a different active manager';
  end if;

  if not exists (
    select 1 from public.organization_memberships m
    where m.organization_id = old_relationship.organization_id
      and m.user_id = old_relationship.employee_user_id and m.active = true
  ) or not exists (
    select 1 from public.organization_memberships m
    where m.organization_id = old_relationship.organization_id
      and m.user_id = new_manager_user_id and m.active = true
  ) then
    raise exception 'Employee and manager must be active members of this organization';
  end if;

  if new_department_id is not null and not exists (
    select 1 from public.organization_departments d
    where d.id = new_department_id
      and d.organization_id = old_relationship.organization_id
      and d.active = true
  ) then
    raise exception 'Department must be active in this organization';
  end if;

  update public.employee_reporting_relationships
  set active = false, ended_at = now(), updated_at = now()
  where id = old_relationship.id;

  insert into public.employee_reporting_relationships (
    organization_id, employee_user_id, manager_user_id,
    department_id, active, created_by
  )
  values (
    old_relationship.organization_id, old_relationship.employee_user_id,
    new_manager_user_id, new_department_id, true, (select auth.uid())
  )
  returning id into new_relationship_id;

  return new_relationship_id;
end;
$$;

revoke all on function public.replace_reporting_relationship(uuid, uuid, uuid)
from public, anon;
grant execute on function public.replace_reporting_relationship(uuid, uuid, uuid)
to authenticated;
