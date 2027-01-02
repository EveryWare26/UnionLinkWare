-- Harden OAuth view access and keep them read-only for authenticated API clients.
-- SECURITY INVOKER ensures the source table RLS policies apply to the caller.
create or replace view public.ulw_ai_my_profile
with (security_barrier = true, security_invoker = true)
as
select p.id, p.full_name, p.work_email, p.job_title, p.work_phone, p.work_location
from public.profiles p
where p.id = (select auth.uid());

create or replace view public.ulw_ai_my_organizations
with (security_barrier = true, security_invoker = true)
as
select m.organization_id, m.role, m.department, o.name as organization_name, o.slug as organization_slug
from public.organization_memberships m
join public.organizations o on o.id = m.organization_id
where m.user_id = (select auth.uid()) and m.active = true;

create or replace view public.ulw_ai_my_action_requests
with (security_barrier = true, security_invoker = true)
as
select a.id, a.subject_type, a.action_summary, a.reason, a.status,
       a.created_at, a.decided_at, a.decision_note
from public.approval_requests a
where a.requester_id = (select auth.uid())
  and a.subject_type in (
    'external_ai_reservation', 'external_ai_expense_report',
    'external_ai_schedule', 'external_ai_profile',
    'external_ai_resource_request', 'external_ai_other'
  )
  and a.subject_id = 'mcp_gateway';

grant select on public.ulw_ai_my_profile to authenticated;
grant select on public.ulw_ai_my_organizations to authenticated;
grant select on public.ulw_ai_my_action_requests to authenticated;

drop policy if exists ulw_oauth_select_guard on public.profiles;
create policy ulw_oauth_select_guard on public.profiles
as restrictive for select to authenticated
using (nullif(auth.jwt() ->> 'client_id', '') is null or id = (select auth.uid()));

drop policy if exists ulw_oauth_select_guard on public.organization_memberships;
create policy ulw_oauth_select_guard on public.organization_memberships
as restrictive for select to authenticated
using (nullif(auth.jwt() ->> 'client_id', '') is null or user_id = (select auth.uid()));

drop policy if exists ulw_oauth_select_guard on public.organizations;
create policy ulw_oauth_select_guard on public.organizations
as restrictive for select to authenticated
using (nullif(auth.jwt() ->> 'client_id', '') is null or exists (
  select 1 from public.organization_memberships m
  where m.organization_id = organizations.id
    and m.user_id = (select auth.uid()) and m.active = true
));

drop policy if exists ulw_oauth_select_guard on public.approval_requests;
create policy ulw_oauth_select_guard on public.approval_requests
as restrictive for select to authenticated
using (nullif(auth.jwt() ->> 'client_id', '') is null or requester_id = (select auth.uid()));
