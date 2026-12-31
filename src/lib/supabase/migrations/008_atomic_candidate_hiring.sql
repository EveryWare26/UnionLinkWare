-- UnionLinkWare Milestone 8: atomic candidate hire and onboarding assignment.
-- Requires migrations 001-007 to be reviewed and applied first.

create or replace function public.hire_candidate_and_assign_onboarding(
  target_application_id uuid,
  target_program_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := auth.uid();
  application_row public.candidate_applications%rowtype;
  program_org uuid;
  assignment_id uuid;
begin
  if actor_id is null then
    raise exception 'Authentication required';
  end if;

  select * into application_row
  from public.candidate_applications
  where id = target_application_id
  for update;

  if not found then
    raise exception 'Candidate application not found';
  end if;

  if not public.has_org_role(
    application_row.organization_id,
    array['owner','admin','manager','employer']::public.membership_role[]
  ) then
    raise exception 'You are not authorized to hire for this organization';
  end if;

  if application_row.status not in ('offer','interview','under_review','submitted') then
    raise exception 'This application cannot be hired from its current status';
  end if;

  select p.organization_id into program_org
  from public.onboarding_programs p
  where p.id = target_program_id
    and p.organization_id = application_row.organization_id
    and p.active = true;

  if program_org is null then
    raise exception 'Choose an active onboarding program from this company';
  end if;

  if not exists (
    select 1 from public.onboarding_items i
    where i.program_id = target_program_id
      and i.organization_id = application_row.organization_id
      and i.required = true
  ) then
    raise exception 'The onboarding program must contain at least one required item';
  end if;

  insert into public.organization_memberships (
    organization_id, user_id, role, active, onboarding_required, onboarding_completed_at
  ) values (
    application_row.organization_id, application_row.applicant_user_id,
    'employee'::public.membership_role, true, true, null
  )
  on conflict (organization_id, user_id) do update
  set active = true,
      role = case
        when public.organization_memberships.role in (
          'owner'::public.membership_role,
          'admin'::public.membership_role,
          'manager'::public.membership_role
        ) then public.organization_memberships.role
        else 'employee'::public.membership_role
      end,
      onboarding_required = true,
      onboarding_completed_at = null;

  insert into public.onboarding_assignments (
    organization_id, program_id, user_id, assigned_by
  ) values (
    application_row.organization_id, target_program_id,
    application_row.applicant_user_id, actor_id
  )
  on conflict (program_id, user_id) do update
  set assigned_by = excluded.assigned_by
  returning id into assignment_id;

  perform set_config('app.ulw_hire_workflow', 'on', true);

  update public.candidate_applications
  set status = 'hired',
      reviewed_by = actor_id,
      reviewed_at = now(),
      updated_at = now()
  where id = target_application_id;

  insert into public.audit_events (
    organization_id, actor_id, event_type, target_type, target_id,
    before_data, after_data, outcome
  ) values (
    application_row.organization_id, actor_id, 'candidate_hired',
    'candidate_application', target_application_id::text,
    jsonb_build_object('status', application_row.status),
    jsonb_build_object(
      'status', 'hired',
      'employee_user_id', application_row.applicant_user_id,
      'onboarding_assignment_id', assignment_id,
      'onboarding_program_id', target_program_id
    ),
    'success'
  );

  return assignment_id;
end;
$$;

revoke all on function public.hire_candidate_and_assign_onboarding(uuid, uuid)
from public, anon;
grant execute on function public.hire_candidate_and_assign_onboarding(uuid, uuid)
to authenticated;

comment on function public.hire_candidate_and_assign_onboarding(uuid, uuid) is
  'Atomically authorizes a company hire, activates an employee membership, assigns required onboarding, updates application status, and records an audit event.';
