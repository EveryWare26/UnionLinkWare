-- UnionLinkWare Milestone 9: enforce onboarding restriction at the database boundary.
-- Requires reviewed migrations 001-008. Do not apply until the full migration chain
-- has been validated against the live Supabase schema.

-- Employees who have outstanding required onboarding may still read their own
-- membership row, but are not considered active organization members for RLS.
create or replace function public.is_org_member(target_org uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.organization_memberships m
    where m.organization_id = target_org
      and m.user_id = (select auth.uid())
      and m.active = true
      and coalesce(m.onboarding_required, false) = false
  );
$$;

revoke all on function public.is_org_member(uuid) from public, anon;
grant execute on function public.is_org_member(uuid) to authenticated;

-- Role-based RLS policies must honor the same onboarding restriction.
create or replace function public.has_org_role(
  target_org uuid,
  allowed_roles public.membership_role[]
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $
  select exists (
    select 1
    from public.organization_memberships m
    where m.organization_id = target_org
      and m.user_id = (select auth.uid())
      and m.active = true
      and coalesce(m.onboarding_required, false) = false
      and m.role = any(allowed_roles)
  );
$;

revoke all on function public.has_org_role(uuid, public.membership_role[]) from public, anon;
grant execute on function public.has_org_role(uuid, public.membership_role[]) to authenticated;

drop policy if exists memberships_select_org_member on public.organization_memberships;
create policy memberships_select_org_member
on public.organization_memberships
for select to authenticated
using (public.is_org_member(organization_id));

drop policy if exists memberships_select_self on public.organization_memberships;
create policy memberships_select_self
on public.organization_memberships
for select to authenticated
using (user_id = (select auth.uid()));

-- Do not let a restricted new hire enumerate coworkers through the profile
-- directory policy's previous direct membership join.
drop policy if exists profiles_select_org_members on public.profiles;
drop policy if exists "profiles_select_org_members" on public.profiles;
create policy profiles_select_org_members
on public.profiles
for select to authenticated
using (
  exists (
    select 1
    from public.organization_memberships mine
    join public.organization_memberships theirs
      on theirs.organization_id = mine.organization_id
    where mine.user_id = (select auth.uid())
      and mine.active = true
      and public.is_org_member(mine.organization_id)
      and theirs.user_id = profiles.id
      and theirs.active = true
  )
);

-- Certain onboarding items require an authorized manager to verify completion.
alter table public.onboarding_items
  add column if not exists requires_verification boolean not null default false;

update public.onboarding_items
set requires_verification = true
where item_type in ('training_video', 'document', 'presentation')
  and requires_verification = false;

alter table public.onboarding_item_completions
  add column if not exists verified_by uuid references public.profiles(id) on delete set null,
  add column if not exists verified_at timestamptz,
  add column if not exists verification_notes text;

-- Applicants/employees can submit a completion record, but cannot self-verify.
revoke insert, update, delete on public.onboarding_item_completions from anon, authenticated;
grant select on public.onboarding_item_completions to authenticated;
grant insert (organization_id, assignment_id, item_id, completed_by)
  on public.onboarding_item_completions to authenticated;
grant update (verified_by, verified_at, verification_notes)
  on public.onboarding_item_completions to authenticated;

drop policy if exists onboarding_completions_admin_verify on public.onboarding_item_completions;
create policy onboarding_completions_admin_verify
on public.onboarding_item_completions
for update to authenticated
using (
  public.has_org_role(
    organization_id,
    array['owner','admin','manager']::public.membership_role[]
  )
)
with check (
  public.has_org_role(
    organization_id,
    array['owner','admin','manager']::public.membership_role[]
  )
);

create or replace function public.guard_onboarding_completion_write()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  assigned_user uuid;
  item_org uuid;
begin
  if tg_op = 'INSERT' then
    if new.completed_by is distinct from (select auth.uid()) then
      raise exception 'Completion must be submitted by the assigned employee';
    end if;
    select a.user_id into assigned_user
    from public.onboarding_assignments a
    where a.id = new.assignment_id
      and a.organization_id = new.organization_id;
    if assigned_user is distinct from (select auth.uid()) then
      raise exception 'You may submit completion only for your own assignment';
    end if;
    select i.organization_id into item_org
    from public.onboarding_items i
    join public.onboarding_assignments a
      on a.program_id = i.program_id
     and a.organization_id = i.organization_id
    where i.id = new.item_id
      and a.id = new.assignment_id;
    if item_org is distinct from new.organization_id then
      raise exception 'The onboarding item is not part of this assignment';
    end if;
    if new.verified_by is not null or new.verified_at is not null then
      raise exception 'Employees cannot verify their own completion';
    end if;
    return new;
  elsif tg_op = 'UPDATE' then
    if new.organization_id is distinct from old.organization_id
       or new.assignment_id is distinct from old.assignment_id
       or new.item_id is distinct from old.item_id
       or new.completed_by is distinct from old.completed_by
       or new.completed_at is distinct from old.completed_at then
      raise exception 'Submitted completion details are immutable';
    end if;
    if not public.has_org_role(
      old.organization_id,
      array['owner','admin','manager']::public.membership_role[]
    ) then
      raise exception 'Only an authorized manager can verify onboarding';
    end if;
    if new.verified_at is not null then
      new.verified_by := (select auth.uid());
    else
      new.verified_by := null;
    end if;
    return new;
  end if;
  raise exception 'Unsupported completion operation';
end;
$$;

revoke all on function public.guard_onboarding_completion_write() from public, anon, authenticated;
drop trigger if exists onboarding_completion_write_guard on public.onboarding_item_completions;
create trigger onboarding_completion_write_guard
before insert or update on public.onboarding_item_completions
for each row execute function public.guard_onboarding_completion_write();

-- Recalculate each assignment and employee gate using verified completions.
create or replace function public.refresh_employee_onboarding_state(
  target_org_id uuid,
  target_user_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  has_any_assignment boolean;
  has_incomplete boolean;
begin
  select exists (
    select 1
    from public.onboarding_assignments a
    where a.organization_id = target_org_id
      and a.user_id = target_user_id
  ) into has_any_assignment;

  -- An assignment with zero required items is not treated as complete.
  -- This prevents removing all required items from silently unlocking an employee.
  select exists (
    select 1
    from public.onboarding_assignments a
    where a.organization_id = target_org_id
      and a.user_id = target_user_id
      and (
        not exists (
          select 1
          from public.onboarding_items i
          where i.program_id = a.program_id
            and i.organization_id = a.organization_id
            and i.required = true
        )
        or exists (
          select 1
          from public.onboarding_items i
          where i.program_id = a.program_id
            and i.organization_id = a.organization_id
            and i.required = true
            and not exists (
              select 1
              from public.onboarding_item_completions c
              where c.assignment_id = a.id
                and c.item_id = i.id
                and (
                  i.requires_verification = false
                  or c.verified_at is not null
                )
            )
        )
      )
  ) into has_incomplete;

  update public.onboarding_assignments a
  set completed_at = case
    when exists (
      select 1
      from public.onboarding_items i
      where i.program_id = a.program_id
        and i.organization_id = a.organization_id
        and i.required = true
    )
    and not exists (
      select 1
      from public.onboarding_items i
      where i.program_id = a.program_id
        and i.organization_id = a.organization_id
        and i.required = true
        and not exists (
          select 1
          from public.onboarding_item_completions c
          where c.assignment_id = a.id
            and c.item_id = i.id
            and (i.requires_verification = false or c.verified_at is not null)
        )
    ) then coalesce(a.completed_at, now())
    else null
  end
  where a.organization_id = target_org_id
    and a.user_id = target_user_id
    and a.completed_at is distinct from case
      when exists (
        select 1
        from public.onboarding_items i
        where i.program_id = a.program_id
          and i.organization_id = a.organization_id
          and i.required = true
      )
      and not exists (
        select 1
        from public.onboarding_items i
        where i.program_id = a.program_id
          and i.organization_id = a.organization_id
          and i.required = true
          and not exists (
            select 1
            from public.onboarding_item_completions c
            where c.assignment_id = a.id
              and c.item_id = i.id
              and (i.requires_verification = false or c.verified_at is not null)
          )
      ) then coalesce(a.completed_at, now())
      else null
    end;

  update public.organization_memberships m
  set onboarding_required = case
        when has_any_assignment then has_incomplete
        else m.onboarding_required
      end,
      onboarding_completed_at = case
        when has_any_assignment and not has_incomplete then coalesce(m.onboarding_completed_at, now())
        when has_incomplete then null
        else m.onboarding_completed_at
      end
  where m.organization_id = target_org_id
    and m.user_id = target_user_id
    and m.active = true;
end;
$$;

revoke all on function public.refresh_employee_onboarding_state(uuid, uuid)
from public, anon, authenticated;

create or replace function public.sync_onboarding_assignment_gate()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    perform public.refresh_employee_onboarding_state(old.organization_id, old.user_id);
    return old;
  end if;
  perform public.refresh_employee_onboarding_state(new.organization_id, new.user_id);
  if tg_op = 'UPDATE'
     and (old.organization_id is distinct from new.organization_id
       or old.user_id is distinct from new.user_id) then
    perform public.refresh_employee_onboarding_state(old.organization_id, old.user_id);
  end if;
  return new;
end;
$$;
revoke all on function public.sync_onboarding_assignment_gate() from public, anon, authenticated;
drop trigger if exists onboarding_assignment_requires_completion on public.onboarding_assignments;
drop trigger if exists onboarding_assignment_gate_sync on public.onboarding_assignments;
create trigger onboarding_assignment_gate_sync
after insert or update or delete on public.onboarding_assignments
for each row execute function public.sync_onboarding_assignment_gate();

create or replace function public.sync_onboarding_item_gate()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  assignment_row record;
begin
  -- Refresh assignments from the old program when an item is moved or deleted.
  if tg_op = 'DELETE' or (
    tg_op = 'UPDATE'
    and (
      old.organization_id is distinct from new.organization_id
      or old.program_id is distinct from new.program_id
    )
  ) then
    for assignment_row in
      select a.organization_id, a.user_id
      from public.onboarding_assignments a
      where a.organization_id = old.organization_id
        and a.program_id = old.program_id
    loop
      perform public.refresh_employee_onboarding_state(
        assignment_row.organization_id, assignment_row.user_id
      );
    end loop;
  end if;

  -- Refresh assignments from the new/current program after insert or update.
  if tg_op <> 'DELETE' then
    for assignment_row in
      select a.organization_id, a.user_id
      from public.onboarding_assignments a
      where a.organization_id = new.organization_id
        and a.program_id = new.program_id
    loop
      perform public.refresh_employee_onboarding_state(
        assignment_row.organization_id, assignment_row.user_id
      );
    end loop;
  end if;

  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;
revoke all on function public.sync_onboarding_item_gate() from public, anon, authenticated;
drop trigger if exists onboarding_item_gate_sync on public.onboarding_items;
create trigger onboarding_item_gate_sync
after insert or update or delete on public.onboarding_items
for each row execute function public.sync_onboarding_item_gate();

create or replace function public.sync_onboarding_completion_gate()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_assignment uuid;
  target_org uuid;
  target_user uuid;
begin
  if tg_op = 'DELETE' then
    target_assignment := old.assignment_id;
  else
    target_assignment := new.assignment_id;
  end if;
  select a.organization_id, a.user_id
    into target_org, target_user
  from public.onboarding_assignments a
  where a.id = target_assignment;
  if target_user is not null then
    perform public.refresh_employee_onboarding_state(target_org, target_user);
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;
revoke all on function public.sync_onboarding_completion_gate() from public, anon, authenticated;
drop trigger if exists onboarding_completion_progress on public.onboarding_item_completions;
drop trigger if exists onboarding_completion_gate_sync on public.onboarding_item_completions;
create trigger onboarding_completion_gate_sync
after insert or update or delete on public.onboarding_item_completions
for each row execute function public.sync_onboarding_completion_gate();


-- Keep the membership-update helper aligned with the onboarding access gate.
-- This closes the direct-helper path that would otherwise allow a restricted
-- active admin/owner to update another membership while onboarding is incomplete.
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
      and coalesce(actor.onboarding_required, false) = false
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
) from public, anon;
grant execute on function public.can_manage_membership(
  uuid, uuid, public.membership_role
) to authenticated;
