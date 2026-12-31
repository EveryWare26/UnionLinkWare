-- UnionLinkWare: company subscriptions and employee license allocation
-- Prepared on feature/company-licensing. Review and test before applying to production.
-- No prices or plan tiers are seeded; commercial packaging remains configurable.

begin;

create table if not exists public.subscription_plans (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text,
  billing_interval text not null default 'monthly'
    check (billing_interval in ('monthly', 'yearly')),
  price numeric(12,2) not null default 0 check (price >= 0),
  included_seats integer not null default 1 check (included_seats >= 1),
  features jsonb not null default '{}'::jsonb
    check (jsonb_typeof(features) = 'object'),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organization_subscriptions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null unique
    references public.organizations(id) on delete restrict,
  plan_id uuid not null
    references public.subscription_plans(id) on delete restrict,
  status text not null default 'trialing'
    check (status in ('trialing', 'active', 'past_due', 'paused', 'cancelled', 'incomplete')),
  included_seats integer not null check (included_seats >= 1),
  additional_seats integer not null default 0 check (additional_seats >= 0),
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  billing_customer_reference text,
  billing_subscription_reference text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint organization_subscription_period_valid
    check (current_period_end is null or current_period_start is null
           or current_period_end > current_period_start)
);

-- Composite key allows the license row to prove that its membership belongs
-- to the same organization and user; it does not alter existing membership IDs.
create unique index if not exists organization_memberships_id_org_user_uidx
  on public.organization_memberships (id, organization_id, user_id);

create table if not exists public.organization_license_assignments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null
    references public.organizations(id) on delete restrict,
  membership_id uuid not null,
  user_id uuid not null,
  status text not null default 'assigned'
    check (status in ('assigned', 'released')),
  assigned_at timestamptz not null default now(),
  released_at timestamptz,
  assigned_by uuid references public.profiles(id) on delete set null,
  released_by uuid references public.profiles(id) on delete set null,
  release_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint license_assignment_membership_scope_fk
    foreign key (membership_id, organization_id, user_id)
    references public.organization_memberships (id, organization_id, user_id)
    on delete restrict,
  constraint license_assignment_release_state_valid
    check ((status = 'assigned' and released_at is null)
        or (status = 'released' and released_at is not null))
);

create unique index if not exists organization_license_one_active_membership_uidx
  on public.organization_license_assignments (organization_id, membership_id)
  where status = 'assigned';

create index if not exists organization_license_assignments_org_status_idx
  on public.organization_license_assignments (organization_id, status);

create index if not exists organization_license_assignments_user_idx
  on public.organization_license_assignments (user_id);

-- All seat changes go through these transaction-safe functions. The subscription
-- row lock serializes concurrent assignments so the seat cap cannot be exceeded.
create or replace function public.assign_organization_license(
  p_organization_id uuid,
  p_membership_id uuid
)
returns uuid
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_actor uuid := (select auth.uid());
  v_subscription public.organization_subscriptions%rowtype;
  v_membership public.organization_memberships%rowtype;
  v_assignment_id uuid;
  v_used integer;
begin
  if v_actor is null
     or not public.has_org_role(
       p_organization_id,
       array['owner'::public.membership_role, 'admin'::public.membership_role]
     ) then
    raise exception 'Not authorized to assign organization licenses.';
  end if;

  select * into v_subscription
  from public.organization_subscriptions
  where organization_id = p_organization_id
  for update;

  if not found or v_subscription.status not in ('trialing', 'active') then
    raise exception 'The organization does not have an active subscription.';
  end if;

  select * into v_membership
  from public.organization_memberships
  where id = p_membership_id
    and organization_id = p_organization_id
    and active = true;

  if not found then
    raise exception 'An active organization membership is required.';
  end if;

  select id into v_assignment_id
  from public.organization_license_assignments
  where organization_id = p_organization_id
    and membership_id = p_membership_id
    and status = 'assigned';

  if v_assignment_id is not null then
    return v_assignment_id;
  end if;

  select count(*)::integer into v_used
  from public.organization_license_assignments
  where organization_id = p_organization_id
    and status = 'assigned';

  if v_used >= v_subscription.included_seats + v_subscription.additional_seats then
    raise exception 'No available organization licenses. Purchase additional seats or release an assigned seat.';
  end if;

  update public.organization_license_assignments
  set status = 'assigned',
      assigned_at = now(),
      released_at = null,
      assigned_by = v_actor,
      released_by = null,
      release_reason = null,
      updated_at = now()
  where id = (
    select id
    from public.organization_license_assignments
    where organization_id = p_organization_id
      and membership_id = p_membership_id
      and status = 'released'
    order by released_at desc nulls last, created_at desc
    limit 1
  )
  returning id into v_assignment_id;

  if v_assignment_id is null then
    insert into public.organization_license_assignments
      (organization_id, membership_id, user_id, status, assigned_by)
    values
      (p_organization_id, p_membership_id, v_membership.user_id, 'assigned', v_actor)
    returning id into v_assignment_id;
  end if;

  insert into public.audit_events
    (organization_id, actor_id, event_type, target_type, target_id,
     after_data, outcome)
  values
    (p_organization_id, v_actor, 'organization_license.assigned',
     'organization_license_assignment', v_assignment_id::text,
     jsonb_build_object('membership_id', p_membership_id,
                        'user_id', v_membership.user_id),
     'success');

  return v_assignment_id;
end;
$function$;

create or replace function public.release_organization_license(
  p_organization_id uuid,
  p_membership_id uuid,
  p_reason text default null
)
returns boolean
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_actor uuid := (select auth.uid());
  v_assignment_id uuid;
begin
  if v_actor is null
     or not public.has_org_role(
       p_organization_id,
       array['owner'::public.membership_role, 'admin'::public.membership_role]
     ) then
    raise exception 'Not authorized to release organization licenses.';
  end if;

  perform 1
  from public.organization_subscriptions
  where organization_id = p_organization_id
  for update;

  update public.organization_license_assignments
  set status = 'released',
      released_at = now(),
      released_by = v_actor,
      release_reason = nullif(trim(p_reason), ''),
      updated_at = now()
  where organization_id = p_organization_id
    and membership_id = p_membership_id
    and status = 'assigned'
  returning id into v_assignment_id;

  if v_assignment_id is null then
    return false;
  end if;

  insert into public.audit_events
    (organization_id, actor_id, event_type, target_type, target_id,
     after_data, outcome)
  values
    (p_organization_id, v_actor, 'organization_license.released',
     'organization_license_assignment', v_assignment_id::text,
     jsonb_build_object('membership_id', p_membership_id,
                        'reason', nullif(trim(p_reason), '')),
     'success');

  return true;
end;
$function$;

-- Automatically reclaim a seat when an employee membership is deactivated.
create or replace function public.release_license_on_membership_deactivation()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if old.active = true and new.active = false then
    update public.organization_license_assignments
    set status = 'released',
        released_at = now(),
        release_reason = 'membership_deactivated',
        updated_at = now()
    where organization_id = new.organization_id
      and membership_id = new.id
      and status = 'assigned';

    insert into public.audit_events
      (organization_id, actor_id, event_type, target_type, target_id,
       after_data, outcome)
    values
      (new.organization_id, (select auth.uid()),
       'organization_license.released_on_membership_deactivation',
       'organization_membership', new.id::text,
       jsonb_build_object('user_id', new.user_id),
       'success');
  end if;

  return new;
end;
$function$;

revoke all on function public.release_license_on_membership_deactivation()
from public, anon, authenticated;

drop trigger if exists organization_membership_release_license
  on public.organization_memberships;

create trigger organization_membership_release_license
after update of active on public.organization_memberships
for each row
when (old.active is distinct from new.active)
execute function public.release_license_on_membership_deactivation();

alter table public.subscription_plans enable row level security;
alter table public.organization_subscriptions enable row level security;
alter table public.organization_license_assignments enable row level security;

drop policy if exists subscription_plans_read_active
  on public.subscription_plans;
create policy subscription_plans_read_active
  on public.subscription_plans
  for select to authenticated
  using (active = true);

drop policy if exists organization_subscriptions_admin_read
  on public.organization_subscriptions;
create policy organization_subscriptions_admin_read
  on public.organization_subscriptions
  for select to authenticated
  using (public.has_org_role(
    organization_id,
    array['owner'::public.membership_role, 'admin'::public.membership_role]
  ));

drop policy if exists organization_license_assignments_admin_read
  on public.organization_license_assignments;
create policy organization_license_assignments_admin_read
  on public.organization_license_assignments
  for select to authenticated
  using (public.has_org_role(
    organization_id,
    array['owner'::public.membership_role, 'admin'::public.membership_role]
  ));

grant select on public.subscription_plans to authenticated;
grant select on public.organization_subscriptions to authenticated;
grant select on public.organization_license_assignments to authenticated;

revoke all on function public.assign_organization_license(uuid, uuid) from public;
revoke all on function public.release_organization_license(uuid, uuid, text) from public;
grant execute on function public.assign_organization_license(uuid, uuid) to authenticated;
grant execute on function public.release_organization_license(uuid, uuid, text) to authenticated;

commit;
