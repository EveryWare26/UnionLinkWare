-- UnionLinkWare: free verified school package with unlimited seats.
-- BLOCKED from production application until school email/domain/handle verification
-- is implemented and enforced in this RPC. The feature flag alone is not proof
-- that an organization is a verified school.
insert into public.subscription_plans
  (code, name, description, billing_interval, price, included_seats, features, active, tagline, display_order, is_public)
values
  ('school', 'School', 'Free ULW school access for verified educational organizations, with unlimited school staff and student seats.', 'monthly', 0, 1,
   '{"unlimited_seats":true,"additional_seat_monthly_rate":null,"currency":"USD","school_verification_required":true}'::jsonb,
   true, 'Free for verified schools · Unlimited seats', 0, true)
on conflict (code) do update set
  name=excluded.name, description=excluded.description, billing_interval=excluded.billing_interval,
  price=excluded.price, included_seats=excluded.included_seats, features=excluded.features,
  active=excluded.active, tagline=excluded.tagline, display_order=excluded.display_order,
  is_public=excluded.is_public, updated_at=now();

create or replace function public.assign_organization_license(
  p_organization_id uuid, p_membership_id uuid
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
  v_unlimited boolean := false;
begin
  if v_actor is null or not private.has_org_role(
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

  select coalesce((features->>'unlimited_seats')::boolean, false)
    into v_unlimited
  from public.subscription_plans
  where id = v_subscription.plan_id;

  select * into v_membership
  from public.organization_memberships
  where id = p_membership_id and organization_id = p_organization_id and active = true
  for update;

  if not found then
    raise exception 'An active organization membership is required.';
  end if;

  select id into v_assignment_id
  from public.organization_license_assignments
  where organization_id = p_organization_id and membership_id = p_membership_id and status = 'assigned';

  if v_assignment_id is not null then return v_assignment_id; end if;

  if not v_unlimited then
    select count(*)::integer into v_used
    from public.organization_license_assignments
    where organization_id = p_organization_id and status = 'assigned';

    if v_used >= v_subscription.included_seats + v_subscription.additional_seats then
      raise exception 'No available organization licenses. Purchase additional seats or release an assigned seat.';
    end if;
  end if;

  update public.organization_license_assignments
  set status='assigned', assigned_at=now(), released_at=null, assigned_by=v_actor,
      released_by=null, release_reason=null, updated_at=now()
  where id = (
    select id from public.organization_license_assignments
    where organization_id=p_organization_id and membership_id=p_membership_id and status='released'
    order by released_at desc nulls last, created_at desc limit 1
  )
  returning id into v_assignment_id;

  if v_assignment_id is null then
    insert into public.organization_license_assignments
      (organization_id, membership_id, user_id, status, assigned_by)
    values (p_organization_id, p_membership_id, v_membership.user_id, 'assigned', v_actor)
    returning id into v_assignment_id;
  end if;

  insert into public.audit_events
    (organization_id, actor_id, event_type, target_type, target_id, after_data, outcome)
  values
    (p_organization_id, v_actor, 'organization_license.assigned',
     'organization_license_assignment', v_assignment_id::text,
     jsonb_build_object('membership_id',p_membership_id,'user_id',v_membership.user_id,
                        'unlimited_school_seats',v_unlimited), 'success');

  return v_assignment_id;
end;
$function$;

revoke all on function public.assign_organization_license(uuid, uuid) from public;
grant execute on function public.assign_organization_license(uuid, uuid) to authenticated;
