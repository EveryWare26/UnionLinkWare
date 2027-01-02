-- Expose only minimal, user-scoped fields to OAuth MCP clients.
-- OAuth clients must use these security-barrier views; direct SELECT on source tables is denied.
-- First-party sessions without client_id retain the existing table access model.

create or replace view public.ulw_ai_my_profile
with (security_barrier = true)
as
select p.id, p.full_name, p.work_email, p.job_title, p.work_phone, p.work_location
from public.profiles p
where p.id = (select auth.uid());

create or replace view public.ulw_ai_my_organizations
with (security_barrier = true)
as
select m.organization_id, m.role, m.department, o.name as organization_name, o.slug as organization_slug
from public.organization_memberships m
join public.organizations o on o.id = m.organization_id
where m.user_id = (select auth.uid()) and m.active = true;

create or replace view public.ulw_ai_my_action_requests
with (security_barrier = true)
as
select a.id, a.subject_type, a.action_summary, a.reason, a.status,
       a.created_at, a.decided_at, a.decision_note
from public.approval_requests a
where a.requester_id = (select auth.uid())
  and a.subject_type in (
    'external_ai_reservation',
    'external_ai_expense_report',
    'external_ai_schedule',
    'external_ai_profile',
    'external_ai_resource_request',
    'external_ai_other'
  )
  and a.subject_id = 'mcp_gateway';

grant select on public.ulw_ai_my_profile to authenticated;
grant select on public.ulw_ai_my_organizations to authenticated;
grant select on public.ulw_ai_my_action_requests to authenticated;

-- OAuth tokens can no longer read source tables directly, even for their own rows.
drop policy if exists ulw_oauth_select_guard on public.profiles;
create policy ulw_oauth_select_guard on public.profiles
as restrictive for select to authenticated
using (nullif(auth.jwt() ->> 'client_id', '') is null);

drop policy if exists ulw_oauth_select_guard on public.organization_memberships;
create policy ulw_oauth_select_guard on public.organization_memberships
as restrictive for select to authenticated
using (nullif(auth.jwt() ->> 'client_id', '') is null);

drop policy if exists ulw_oauth_select_guard on public.organizations;
create policy ulw_oauth_select_guard on public.organizations
as restrictive for select to authenticated
using (nullif(auth.jwt() ->> 'client_id', '') is null);

drop policy if exists ulw_oauth_select_guard on public.approval_requests;
create policy ulw_oauth_select_guard on public.approval_requests
as restrictive for select to authenticated
using (nullif(auth.jwt() ->> 'client_id', '') is null);
