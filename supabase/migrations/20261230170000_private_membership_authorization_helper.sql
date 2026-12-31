-- Move the membership-update authorization helper out of the exposed public API.
-- RLS policies continue to call the private helper; authenticated clients cannot
-- invoke it through the default public PostgREST schema.

begin;

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create or replace function private.can_manage_membership(
  target_org uuid,
  target_user uuid,
  target_role public.membership_role
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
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
$function$;

revoke all on function private.can_manage_membership(
  uuid, uuid, public.membership_role
) from public, anon;
grant execute on function private.can_manage_membership(
  uuid, uuid, public.membership_role
) to authenticated;

drop policy if exists memberships_admin_update_scoped
on public.organization_memberships;

create policy memberships_admin_update_scoped
on public.organization_memberships
for update
to authenticated
using (
  private.can_manage_membership(organization_id, user_id, role)
)
with check (
  private.can_manage_membership(organization_id, user_id, role)
);

drop function public.can_manage_membership(
  uuid, uuid, public.membership_role
);

commit;
