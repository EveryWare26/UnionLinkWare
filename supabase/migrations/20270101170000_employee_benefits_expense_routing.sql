-- ULW employee expense routing, healthcare benefits directory, and HR contacts.
create table if not exists public.organization_department_hr_representatives (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  department_id uuid not null,
  user_id uuid not null references public.profiles(id) on delete restrict,
  active boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint department_hr_department_org_fk foreign key (department_id, organization_id)
    references public.organization_departments(id, organization_id) on delete cascade,
  unique (organization_id, department_id, user_id)
);
create index if not exists department_hr_active_lookup on public.organization_department_hr_representatives(organization_id,department_id) where active;

create table if not exists public.company_benefit_resources (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  title text not null,
  benefit_type text not null check (benefit_type in ('medical','dental','vision','life','disability','retirement','wellness','leave','other')),
  provider_name text,
  plan_name text,
  summary text,
  coverage_details text,
  member_services_phone text,
  member_services_email text,
  provider_website text,
  enrollment_url text,
  effective_date date,
  enrollment_start date,
  enrollment_end date,
  document_storage_path text,
  audience text not null default 'all_employees' check (audience in ('all_employees','eligible_employees','management_only')),
  active boolean not null default true,
  display_order integer not null default 0,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, organization_id)
);
create index if not exists company_benefit_resources_org_active on public.company_benefit_resources(organization_id,active,display_order);
comment on column public.company_benefit_resources.audience is
  'eligible_employees is currently fail-closed to management until an employee-level eligibility assignment source is implemented; all_employees and management_only follow their named audiences.';

create table if not exists public.expense_approval_workflows (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  expense_report_id uuid not null,
  employee_user_id uuid not null references public.profiles(id) on delete restrict,
  department_id uuid,
  manager_user_id uuid references public.profiles(id) on delete set null,
  manager_status text not null default 'pending' check (manager_status in ('pending','approved','denied')),
  manager_decided_at timestamptz,
  manager_note text,
  hr_user_id uuid references public.profiles(id) on delete set null,
  hr_status text not null default 'waiting_manager' check (hr_status in ('waiting_manager','pending','submitted')),
  hr_decided_at timestamptz,
  payout_method text check (payout_method in ('ach','payroll','manual_check','other')),
  payout_status text not null default 'not_submitted' check (payout_status in ('not_submitted','awaiting_provider','processing','paid','failed','cancelled')),
  payout_reference text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint expense_workflow_report_org_fk foreign key (expense_report_id,organization_id)
    references public.expense_reports(id,organization_id) on delete cascade,
  constraint expense_workflow_department_org_fk foreign key (department_id,organization_id)
    references public.organization_departments(id,organization_id) on delete set null (department_id),
  unique (expense_report_id)
);
create index if not exists expense_workflow_manager_queue on public.expense_approval_workflows(organization_id,manager_user_id,manager_status);
create index if not exists expense_workflow_hr_queue on public.expense_approval_workflows(organization_id,hr_user_id,hr_status);

alter table public.organization_department_hr_representatives enable row level security;
alter table public.company_benefit_resources enable row level security;
alter table public.expense_approval_workflows enable row level security;

drop policy if exists department_hr_self_and_admin_read on public.organization_department_hr_representatives;
create policy department_hr_self_and_admin_read on public.organization_department_hr_representatives
for select to authenticated using (
  user_id=(select auth.uid())
  or private.has_org_role(organization_id,array['owner','admin','manager']::public.membership_role[])
  or exists (
    select 1
    from public.employee_reporting_relationships r
    where r.organization_id=organization_department_hr_representatives.organization_id
      and r.department_id=organization_department_hr_representatives.department_id
      and r.employee_user_id=(select auth.uid())
      and r.active=true
  )
);
drop policy if exists department_hr_admin_manage on public.organization_department_hr_representatives;
create policy department_hr_admin_manage on public.organization_department_hr_representatives
for all to authenticated using (
  private.has_org_role(organization_id,array['owner','admin']::public.membership_role[])
) with check (
  private.has_org_role(organization_id,array['owner','admin']::public.membership_role[])
);

drop policy if exists company_benefits_member_read on public.company_benefit_resources;
create policy company_benefits_member_read on public.company_benefit_resources
for select to authenticated using (
  active=true and private.is_org_member(organization_id)
  and (
    audience='all_employees'
    or (audience='eligible_employees' and private.has_org_role(organization_id,array['owner','admin','manager']::public.membership_role[]))
    or (audience='management_only' and private.has_org_role(organization_id,array['owner','admin','manager']::public.membership_role[]))
  )
);
drop policy if exists company_benefits_admin_manage on public.company_benefit_resources;
create policy company_benefits_admin_manage on public.company_benefit_resources
for all to authenticated using (
  private.has_org_role(organization_id,array['owner','admin']::public.membership_role[])
) with check (
  private.has_org_role(organization_id,array['owner','admin']::public.membership_role[])
);

drop policy if exists expense_workflow_employee_read on public.expense_approval_workflows;
create policy expense_workflow_employee_read on public.expense_approval_workflows
for select to authenticated using (employee_user_id=(select auth.uid()));
drop policy if exists expense_workflow_manager_read on public.expense_approval_workflows;
create policy expense_workflow_manager_read on public.expense_approval_workflows
for select to authenticated using (manager_user_id=(select auth.uid()));
drop policy if exists expense_workflow_hr_read on public.expense_approval_workflows;
create policy expense_workflow_hr_read on public.expense_approval_workflows
for select to authenticated using (hr_user_id=(select auth.uid()));
drop policy if exists expense_workflow_admin_read on public.expense_approval_workflows;
create policy expense_workflow_admin_read on public.expense_approval_workflows
for select to authenticated using (private.has_org_role(organization_id,array['owner','admin']::public.membership_role[]));

-- Only trusted server actions may write workflow state; direct client writes are denied.
revoke insert, update, delete on public.expense_approval_workflows from anon, authenticated;
grant select on public.expense_approval_workflows to authenticated;
revoke insert, update, delete on public.company_benefit_resources from anon, authenticated;
grant select on public.company_benefit_resources to authenticated;
grant insert, update, delete on public.company_benefit_resources to authenticated;
revoke insert, update, delete on public.organization_department_hr_representatives from anon, authenticated;
grant select on public.organization_department_hr_representatives to authenticated;
grant insert, update, delete on public.organization_department_hr_representatives to authenticated;



-- Tighten the legacy expense-report policies: the expense.approve permission
-- alone never grants employee approval authority. Only management roles on the
-- employee's active direct reporting line may approve; HR sees only routed reports.
drop policy if exists expense_reports_read_self_or_finance on public.expense_reports;
create policy expense_reports_read_employee_manager_hr_admin on public.expense_reports
for select to authenticated using (
  employee_user_id=(select auth.uid())
  or exists (
    select 1 from public.employee_reporting_relationships r
    where r.organization_id=expense_reports.organization_id
      and r.employee_user_id=expense_reports.employee_user_id
      and r.manager_user_id=(select auth.uid()) and r.active=true
      and private.has_org_role(r.organization_id,array['owner','admin','manager']::public.membership_role[])
  )
  or exists (
    select 1 from public.expense_approval_workflows w
    where w.expense_report_id=expense_reports.id
      and (w.hr_user_id=(select auth.uid()) or private.has_org_role(w.organization_id,array['owner','admin']::public.membership_role[]))
  )
  or private.has_org_role(organization_id,array['owner','admin']::public.membership_role[])
);
drop policy if exists expense_reports_update_self_draft_or_finance on public.expense_reports;
create policy expense_reports_update_employee_draft_only on public.expense_reports
for update to authenticated using (
  employee_user_id=(select auth.uid()) and status='draft'
) with check (
  employee_user_id=(select auth.uid()) and status='draft'
);

-- Build a workflow snapshot when an employee submits a report. Approval authority
-- is assigned only to the employee's active direct manager; HR is resolved by department.
create or replace function private.create_expense_approval_workflow()
returns trigger language plpgsql security definer set search_path='' as $$
declare manager_id uuid; dept_id uuid;
begin
  if new.status='submitted' and (tg_op='INSERT' or (tg_op='UPDATE' and old.status is distinct from new.status)) then
    select r.manager_user_id,r.department_id into manager_id,dept_id
    from public.employee_reporting_relationships r
    where r.organization_id=new.organization_id and r.employee_user_id=new.employee_user_id and r.active=true
    order by r.created_at desc limit 1;
    if manager_id is null then raise exception 'An active direct manager must be assigned before submitting an expense report'; end if;
    insert into public.expense_approval_workflows(organization_id,expense_report_id,employee_user_id,department_id,manager_user_id)
    values(new.organization_id,new.id,new.employee_user_id,dept_id,manager_id)
    on conflict(expense_report_id) do nothing;
  end if;
  return new;
end;
$$;
revoke all on function private.create_expense_approval_workflow() from public,anon,authenticated;
drop trigger if exists expense_report_create_approval_workflow on public.expense_reports;
create trigger expense_report_create_approval_workflow
after insert or update of status on public.expense_reports
for each row execute function private.create_expense_approval_workflow();


-- Employee submission is a server-side transition from draft to submitted.
create or replace function private.employee_submit_expense_report(target_report_id uuid)
returns void language plpgsql security definer set search_path='' as $$
declare report_row public.expense_reports%rowtype;
begin
  if (select auth.uid()) is null then raise exception 'Authentication required'; end if;
  select * into report_row from public.expense_reports where id=target_report_id for update;
  if not found or report_row.employee_user_id is distinct from (select auth.uid()) then raise exception 'Only the report owner may submit this expense'; end if;
  if report_row.status<>'draft' then raise exception 'Only draft reports may be submitted'; end if;
  if not private.is_org_member(report_row.organization_id) then raise exception 'Active organization membership required'; end if;
  if not exists(select 1 from public.employee_reporting_relationships r where r.organization_id=report_row.organization_id and r.employee_user_id=report_row.employee_user_id and r.active=true) then
    raise exception 'A direct manager must be assigned before submitting an expense report';
  end if;
  update public.expense_reports set status='submitted',submitted_at=now(),updated_at=now() where id=target_report_id;
end;
$$;
revoke all on function private.employee_submit_expense_report(uuid) from public,anon;
grant execute on function private.employee_submit_expense_report(uuid) to authenticated;

-- Manager approval/denial is limited to the active direct manager and management roles.
create or replace function private.manager_decide_expense(target_report_id uuid, decision text, note text default null)
returns void language plpgsql security definer set search_path='' as $$
declare w public.expense_approval_workflows%rowtype;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if decision not in ('approved','denied') then raise exception 'Invalid manager decision'; end if;
  select * into w from public.expense_approval_workflows where expense_report_id=target_report_id for update;
  if not found or w.manager_user_id is distinct from auth.uid() then raise exception 'Only the assigned direct manager may decide this expense'; end if;
  if not private.has_org_role(w.organization_id,array['owner','admin','manager']::public.membership_role[]) then raise exception 'Management role required'; end if;
  if not exists(select 1 from public.employee_reporting_relationships r where r.organization_id=w.organization_id and r.employee_user_id=w.employee_user_id and r.manager_user_id=auth.uid() and r.active=true) then raise exception 'The assigned manager relationship is no longer active'; end if;
  if w.manager_status<>'pending' then raise exception 'Manager decision already recorded'; end if;
  if decision='approved' and not exists(
    select 1 from public.organization_department_hr_representatives h
    where h.organization_id=w.organization_id and h.department_id=w.department_id and h.active=true
  ) then raise exception 'No active HR representative is assigned to this department'; end if;
  update public.expense_reports
    set status=decision,decided_by=auth.uid(),decided_at=now(),decision_note=left(note,1000),updated_at=now()
    where id=target_report_id and organization_id=w.organization_id and status='submitted';
  if not found then raise exception 'Expense report is no longer awaiting manager decision'; end if;
  update public.expense_approval_workflows
    set manager_status=decision,manager_decided_at=now(),manager_note=left(note,1000),
        hr_status=case when decision='approved' then 'pending' else 'waiting_manager' end,
        hr_user_id=case when decision='approved' then (
          select h.user_id from public.organization_department_hr_representatives h
          where h.organization_id=w.organization_id and h.department_id=w.department_id and h.active=true
          order by h.created_at desc limit 1
        ) else null end,
        updated_at=now()
    where id=w.id;
end;
$$;
revoke all on function private.manager_decide_expense(uuid,text,text) from public,anon;
grant execute on function private.manager_decide_expense(uuid,text,text) to authenticated;

-- HR may select a reimbursement method and submit a payout request only after
-- manager approval. This records a payout instruction; a provider must execute it.
create or replace function private.hr_submit_expense_reimbursement(target_report_id uuid, selected_method text)
returns void language plpgsql security definer set search_path='' as $$
declare w public.expense_approval_workflows%rowtype;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if selected_method not in ('ach','payroll','manual_check','other') then raise exception 'Unsupported reimbursement method'; end if;
  select * into w from public.expense_approval_workflows where expense_report_id=target_report_id for update;
  if not found or w.hr_user_id is distinct from auth.uid() then raise exception 'Only the assigned department HR representative may submit reimbursement'; end if;
  if w.manager_status<>'approved' or w.hr_status<>'pending' then raise exception 'Manager approval is required before HR reimbursement'; end if;
  update public.expense_approval_workflows set payout_method=selected_method,hr_status='submitted',
    hr_decided_at=now(),payout_status='awaiting_provider',updated_at=now()
  where id=w.id;
  update public.expense_reports set status='approved',updated_at=now()
    where id=target_report_id and organization_id=w.organization_id and employee_user_id=w.employee_user_id and status='approved';
end;
$$;
revoke all on function private.hr_submit_expense_reimbursement(uuid,text) from public,anon;
grant execute on function private.hr_submit_expense_reimbursement(uuid,text) to authenticated;

-- No payment is initiated by this schema. Provider integration must verify the
-- employee payout destination and create an auditable, idempotent disbursement.


-- PostgREST exposes public schema RPCs. These authenticated wrappers preserve
-- the caller JWT so auth.uid() remains the employee/manager/HR actor.

-- Public schema wrappers for authenticated PostgREST calls. They execute the
-- private SECURITY DEFINER functions while retaining auth.uid() from the JWT.
create or replace function public.employee_submit_expense_report(target_report_id uuid)
returns void language plpgsql security definer set search_path='' as $$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  perform private.employee_submit_expense_report(target_report_id);
end;
$$;
create or replace function public.manager_decide_expense(target_report_id uuid, decision text, note text default null)
returns void language plpgsql security definer set search_path='' as $$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  perform private.manager_decide_expense(target_report_id,decision,note);
end;
$$;
create or replace function public.hr_submit_expense_reimbursement(target_report_id uuid, selected_method text)
returns void language plpgsql security definer set search_path='' as $$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  perform private.hr_submit_expense_reimbursement(target_report_id,selected_method);
end;
$$;
revoke all on function public.employee_submit_expense_report(uuid) from public,anon;
revoke all on function public.manager_decide_expense(uuid,text,text) from public,anon;
revoke all on function public.hr_submit_expense_reimbursement(uuid,text) from public,anon;
grant execute on function public.employee_submit_expense_report(uuid) to authenticated;
grant execute on function public.manager_decide_expense(uuid,text,text) to authenticated;
grant execute on function public.hr_submit_expense_reimbursement(uuid,text) to authenticated;
