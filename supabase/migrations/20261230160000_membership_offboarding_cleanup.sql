-- Complete organization offboarding when a membership is deactivated.
-- Preserve the user's profile and personal data; archive only organization-scoped
-- reporting links and release organization-scoped license access.

begin;

create or replace function public.handle_membership_offboarding()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if old.active = true and new.active = false then
    update public.employee_reporting_relationships
    set active = false, updated_at = now()
    where organization_id = new.organization_id
      and active = true
      and (
        employee_user_id = new.user_id
        or manager_user_id = new.user_id
      );

    update public.organization_departments
    set department_head_user_id = null, updated_at = now()
    where organization_id = new.organization_id
      and department_head_user_id = new.user_id;

    insert into public.audit_events
      (organization_id, actor_id, event_type, target_type, target_id, after_data, outcome)
    values
      (new.organization_id, (select auth.uid()),
       'organization_membership.offboarded',
       'organization_membership', new.id::text,
       jsonb_build_object(
         'user_id', new.user_id,
         'reporting_relationships_archived', true,
         'department_head_cleared', true
       ),
       'success');
  end if;

  return new;
end;
$function$;

revoke all on function public.handle_membership_offboarding()
from public, anon, authenticated;

drop trigger if exists organization_membership_offboarding
on public.organization_memberships;

create trigger organization_membership_offboarding
after update of active on public.organization_memberships
for each row
when (old.active is distinct from new.active and new.active = false)
execute function public.handle_membership_offboarding();

commit;
