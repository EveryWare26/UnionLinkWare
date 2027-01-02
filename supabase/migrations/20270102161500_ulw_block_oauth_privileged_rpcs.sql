-- Prevent OAuth client tokens from invoking privileged SECURITY DEFINER business RPCs.
-- First-party ULW sessions remain subject to each function's existing authorization checks.
-- OAuth tokens are intentionally limited to the MCP request workflow.

create or replace function public.choose_existing_company_cards(p_organization_id uuid)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  actor uuid := (select auth.uid());
begin
  if nullif(auth.jwt() ->> 'client_id', '') is not null then
    raise exception 'External AI connections cannot change company card program settings.'
      using errcode = '42501';
  end if;

  if actor is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  if not (
    private.has_org_role(
      p_organization_id,
      array['owner','admin']::public.membership_role[]
    )
    or private.has_org_permission(p_organization_id, 'finance.manage')
  ) then
    raise exception 'Finance management permission required' using errcode = '42501';
  end if;

  insert into public.organization_card_program_settings (
    organization_id, card_program_mode, provider_status, provider_name,
    configured_by, configured_at, updated_at
  ) values (
    p_organization_id, 'existing_company_cards', 'provider_required',
    null, actor, now(), now()
  )
  on conflict (organization_id) do update
    set card_program_mode = 'existing_company_cards',
        provider_status = case
          when public.organization_card_program_settings.provider_status = 'connected'
            then 'connected'
          else 'provider_required'
        end,
        provider_name = case
          when public.organization_card_program_settings.provider_status = 'connected'
            then public.organization_card_program_settings.provider_name
          else null
        end,
        configured_by = actor,
        configured_at = now(),
        updated_at = now();

  insert into public.audit_events (
    organization_id, actor_id, event_type, target_type, target_id, after_data, outcome
  ) values (
    p_organization_id, actor, 'company_card_program_selected',
    'organization_card_program_settings', p_organization_id::text,
    jsonb_build_object('card_program_mode','existing_company_cards','provider_status','provider_required'),
    'success'
  );
end;
$function$;

create or replace function public.employee_submit_expense_report(target_report_id uuid)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if nullif(auth.jwt() ->> 'client_id', '') is not null then
    raise exception 'External AI connections cannot submit expense reports directly.'
      using errcode = '42501';
  end if;
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  perform private.employee_submit_expense_report(target_report_id);
end;
$function$;

create or replace function public.hr_submit_expense_reimbursement(target_report_id uuid, selected_method text)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if nullif(auth.jwt() ->> 'client_id', '') is not null then
    raise exception 'External AI connections cannot submit reimbursements directly.'
      using errcode = '42501';
  end if;
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  perform private.hr_submit_expense_reimbursement(target_report_id, selected_method);
end;
$function$;

create or replace function public.manager_decide_expense(target_report_id uuid, decision text, note text default null)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if nullif(auth.jwt() ->> 'client_id', '') is not null then
    raise exception 'External AI connections cannot approve or deny expense reports.'
      using errcode = '42501';
  end if;
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  perform private.manager_decide_expense(target_report_id, decision, note);
end;
$function$;
