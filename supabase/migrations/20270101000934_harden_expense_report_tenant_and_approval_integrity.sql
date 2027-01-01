-- Enforce tenant consistency between each expense item and its parent report.
do $$
begin
  if not exists (select 1 from pg_constraint where conrelid='public.expense_reports'::regclass and conname='expense_reports_id_organization_unique') then
    alter table public.expense_reports add constraint expense_reports_id_organization_unique unique (id, organization_id);
  end if;
  if not exists (select 1 from pg_constraint where conrelid='public.expense_items'::regclass and conname='expense_items_report_organization_fk') then
    alter table public.expense_items add constraint expense_items_report_organization_fk
      foreign key (report_id, organization_id) references public.expense_reports (id, organization_id) on delete cascade;
  end if;
end $$;

drop policy if exists expense_items_insert_own_draft on public.expense_items;
create policy expense_items_insert_own_draft on public.expense_items for insert to authenticated with check (
  exists (select 1 from public.expense_reports r where r.id=expense_items.report_id
    and r.organization_id=expense_items.organization_id and r.employee_user_id=(select auth.uid()) and r.status='draft')
);
drop policy if exists expense_items_delete_own_draft on public.expense_items;
create policy expense_items_delete_own_draft on public.expense_items for delete to authenticated using (
  exists (select 1 from public.expense_reports r where r.id=expense_items.report_id
    and r.organization_id=expense_items.organization_id and r.employee_user_id=(select auth.uid()) and r.status='draft')
);
drop policy if exists expense_items_read_report_access on public.expense_items;
create policy expense_items_read_report_access on public.expense_items for select to authenticated using (
  exists (select 1 from public.expense_reports r where r.id=expense_items.report_id and r.organization_id=expense_items.organization_id
    and (r.employee_user_id=(select auth.uid()) or private.has_org_permission(r.organization_id,'expense.approve')
      or private.has_org_permission(r.organization_id,'finance.manage')
      or private.has_org_role(r.organization_id,array['owner','admin']::public.membership_role[])))
);
drop policy if exists expense_items_update_own_draft_or_finance on public.expense_items;
create policy expense_items_update_own_draft on public.expense_items for update to authenticated
using (exists (select 1 from public.expense_reports r where r.id=expense_items.report_id and r.organization_id=expense_items.organization_id
  and r.employee_user_id=(select auth.uid()) and r.status='draft'))
with check (exists (select 1 from public.expense_reports r where r.id=expense_items.report_id and r.organization_id=expense_items.organization_id
  and r.employee_user_id=(select auth.uid()) and r.status='draft'));

drop policy if exists expense_reports_update_self_draft_or_finance on public.expense_reports;
create policy expense_reports_update_self_draft_or_finance on public.expense_reports for update to authenticated
using ((employee_user_id=(select auth.uid()) and status='draft') or private.has_org_permission(organization_id,'expense.approve')
  or private.has_org_permission(organization_id,'finance.manage') or private.has_org_role(organization_id,array['owner','admin']::public.membership_role[]))
with check ((employee_user_id=(select auth.uid()) and status in ('draft','submitted')) or private.has_org_permission(organization_id,'expense.approve')
  or private.has_org_permission(organization_id,'finance.manage') or private.has_org_role(organization_id,array['owner','admin']::public.membership_role[]));

create or replace function private.enforce_expense_report_transition()
returns trigger language plpgsql security invoker set search_path='' as $$
declare is_employee boolean; is_finance boolean;
begin
  if new.id is distinct from old.id or new.organization_id is distinct from old.organization_id
    or new.employee_user_id is distinct from old.employee_user_id then
    raise exception 'Expense report ownership and organization cannot be changed';
  end if;
  is_employee := old.employee_user_id=(select auth.uid());
  is_finance := private.has_org_permission(old.organization_id,'expense.approve')
    or private.has_org_permission(old.organization_id,'finance.manage')
    or private.has_org_role(old.organization_id,array['owner','admin']::public.membership_role[]);
  if is_employee then
    if old.status<>'draft' then raise exception 'Only draft expense reports can be edited by the employee'; end if;
    if new.status not in ('draft','submitted') then raise exception 'Employees may only save or submit a draft expense report'; end if;
    if new.decided_by is distinct from old.decided_by or new.decision_note is distinct from old.decision_note
      or new.decided_at is distinct from old.decided_at or new.reimbursed_at is distinct from old.reimbursed_at
      or new.reimbursement_reference is distinct from old.reimbursement_reference then
      raise exception 'Employees cannot change finance decision or reimbursement fields';
    end if;
    if old.status='draft' and new.status='submitted' then
      if not exists(select 1 from public.expense_items i where i.report_id=old.id and i.organization_id=old.organization_id) then
        raise exception 'An expense report must contain at least one expense item before submission';
      end if;
      new.submitted_at:=coalesce(new.submitted_at,now());
    elsif new.submitted_at is distinct from old.submitted_at then
      raise exception 'Submission timestamp is system managed';
    end if;
  elsif is_finance then
    if new.title is distinct from old.title or new.business_purpose is distinct from old.business_purpose
      or new.period_start is distinct from old.period_start or new.period_end is distinct from old.period_end
      or new.total_amount is distinct from old.total_amount or new.currency is distinct from old.currency then
      raise exception 'Finance approval cannot alter employee-submitted expense details';
    end if;
    if new.status is not distinct from old.status then raise exception 'Finance updates must make a valid approval-state transition'; end if;
    if not ((old.status='submitted' and new.status in ('under_review','approved','denied','cancelled'))
      or (old.status='under_review' and new.status in ('approved','denied','cancelled'))
      or (old.status='approved' and new.status='reimbursed')) then
      raise exception 'Invalid expense report status transition: % to %',old.status,new.status;
    end if;
    if new.status in ('approved','denied') then new.decided_by:=(select auth.uid()); new.decided_at:=now();
    elsif new.status='reimbursed' then new.reimbursed_at:=coalesce(new.reimbursed_at,now()); end if;
  else raise exception 'Not authorized to update this expense report';
  end if;
  new.updated_at:=now();
  return new;
end;
$$;
drop trigger if exists expense_report_transition_guard on public.expense_reports;
create trigger expense_report_transition_guard before update on public.expense_reports
for each row execute function private.enforce_expense_report_transition();
