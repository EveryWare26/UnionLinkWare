create or replace function private.set_company_card_open_spending(
  p_organization_id uuid,p_card_id uuid,p_enabled boolean
) returns void language plpgsql security definer set search_path=''
as $$
declare actor uuid:=(select auth.uid()); card_row public.company_payment_cards%rowtype;
begin
  if actor is null then raise exception 'Authentication required' using errcode='42501'; end if;
  if not (private.has_org_role(p_organization_id,array['owner','admin']::public.membership_role[])
    or private.has_org_permission(p_organization_id,'finance.manage')) then
    raise exception 'Finance management permission required' using errcode='42501'; end if;
  select * into card_row from public.company_payment_cards
    where id=p_card_id and organization_id=p_organization_id for update;
  if not found then raise exception 'Card not found in this organization'; end if;
  if card_row.status in ('revoked','cancelled','expired') then
    raise exception 'This card cannot have its spending mode changed'; end if;
  update public.company_payment_cards set open_spending_limit=p_enabled,
    status=case when p_enabled and limit_freeze_reason='spending_limit_reached' and status='frozen' then 'active' else status end,
    wallet_status=case when p_enabled and limit_freeze_reason='spending_limit_reached' and status='frozen' then 'not_available' else wallet_status end,
    limit_frozen_at=case when p_enabled and limit_freeze_reason='spending_limit_reached' then null else limit_frozen_at end,
    limit_freeze_reason=case when p_enabled and limit_freeze_reason='spending_limit_reached' then null else limit_freeze_reason end,
    updated_at=now() where id=p_card_id;
  insert into public.company_card_audit_events(organization_id,card_id,actor_user_id,event_type,event_data)
  values(p_organization_id,p_card_id,actor,'open_spending_'||case when p_enabled then 'enabled' else 'disabled' end,
    jsonb_build_object('enabled',p_enabled,'note','ULW policy setting; issuer enforcement requires an integrated provider'));
end;
$$;
revoke all on function private.set_company_card_open_spending(uuid,uuid,boolean) from public,anon;
grant execute on function private.set_company_card_open_spending(uuid,uuid,boolean) to authenticated;
create or replace function public.set_company_card_open_spending(p_organization_id uuid,p_card_id uuid,p_enabled boolean)
returns void language sql security invoker set search_path=''
as $$ select private.set_company_card_open_spending(p_organization_id,p_card_id,p_enabled); $$;
revoke all on function public.set_company_card_open_spending(uuid,uuid,boolean) from public,anon;
grant execute on function public.set_company_card_open_spending(uuid,uuid,boolean) to authenticated;
