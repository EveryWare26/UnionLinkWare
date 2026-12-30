-- UnionLinkWare Milestone 4: restrict direct membership updates.
-- Review and test in a development Supabase project before applying anywhere else.
--
-- The previous memberships_admin_manage FOR ALL policy allowed any admin to
-- update any membership row, including assigning elevated roles through the
-- Supabase API without going through the guarded server actions.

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
