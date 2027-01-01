create or replace function private.freeze_card_when_limit_reached()
returns trigger language plpgsql security definer set search_path=''
as $$
declare
  card_row public.company_payment_cards%rowtype;
  event_time timestamptz;
  day_total numeric;
  month_total numeric;
  reason text;
  approver record;
begin
  if new.card_id is null or new.status<>'completed'
    or new.transaction_type not in ('purchase','booking','fee') then return new; end if;
  if tg_op='UPDATE' and old.status='completed' then return new; end if;
  event_time:=coalesce(new.occurred_at,new.created_at,now());
  select * into card_row from public.company_payment_cards
    where id=new.card_id and organization_id=new.organization_id for update;
  if not found or card_row.status<>'active' or card_row.open_spending_limit then return new; end if;
  if card_row.per_transaction_limit is not null and new.amount>=card_row.per_transaction_limit then reason:='per_transaction_limit_reached';
  else
    select coalesce(sum(t.amount),0) into day_total from public.financial_transactions t
      where t.card_id=card_row.id and t.status='completed'
        and coalesce(t.occurred_at,t.created_at)::date=event_time::date
        and t.transaction_type in ('purchase','booking','fee');
    select coalesce(sum(t.amount),0) into month_total from public.financial_transactions t
      where t.card_id=card_row.id and t.status='completed'
        and date_trunc('month',coalesce(t.occurred_at,t.created_at))=date_trunc('month',event_time)
        and t.transaction_type in ('purchase','booking','fee');
    if card_row.daily_limit is not null and day_total>=card_row.daily_limit then reason:='daily_limit_reached';
    elsif card_row.monthly_limit is not null and month_total>=card_row.monthly_limit then reason:='monthly_limit_reached'; end if;
  end if;
  if reason is not null then
    update public.company_payment_cards set status='frozen',wallet_status='suspended',
      limit_frozen_at=now(),limit_freeze_reason='spending_limit_reached',updated_at=now()
      where id=card_row.id and status='active';
    insert into public.company_card_audit_events(organization_id,card_id,actor_user_id,event_type,event_data)
    values(card_row.organization_id,card_row.id,null,'automatic_limit_freeze',
      jsonb_build_object('reason',reason,'transaction_id',new.id,'amount',new.amount,
        'day_total',case when reason='daily_limit_reached' then day_total else null end,
        'month_total',case when reason='monthly_limit_reached' then month_total else null end,
        'issuer_enforcement',card_row.spend_controls_enforced));
    insert into public.user_notifications(organization_id,recipient_user_id,notification_type,title,message,related_type,related_id)
    values(card_row.organization_id,card_row.cardholder_user_id,'card_limit_reached',
      'Company card spending limit reached',
      'Your UnionLinkWare card record has been automatically frozen because a configured spending limit was reached. Contact your finance approver.',
      'company_card',card_row.id);
    for approver in
      select distinct m.user_id from public.organization_memberships m
      left join public.organization_permissions p on p.organization_id=m.organization_id and p.user_id=m.user_id
      where m.organization_id=card_row.organization_id and m.active=true
        and (m.role in ('owner','admin') or p.permission_key='finance.manage')
        and m.user_id<>card_row.cardholder_user_id
    loop
      insert into public.user_notifications(organization_id,recipient_user_id,notification_type,title,message,related_type,related_id)
      values(card_row.organization_id,approver.user_id,'card_limit_reached',
        'Employee company card automatically frozen',
        'An assigned company card reached a configured spending limit and was automatically frozen in UnionLinkWare.',
        'company_card',card_row.id);
    end loop;
  end if;
  return new;
end;
$$;
drop trigger if exists financial_transaction_auto_freeze_card on public.financial_transactions;
create trigger financial_transaction_auto_freeze_card
after insert or update of status,amount,card_id,occurred_at
on public.financial_transactions for each row
execute function private.freeze_card_when_limit_reached();

create or replace function private.set_company_card_open_spending(
  p_organization_id uuid,p_card_id uuid,p_enabled boolean
) returns void language plpgsql security definer set search_path=''
as $$
declare
  actor uuid:=(select auth.uid());
  card_row public.company_payment_cards%rowtype;
  day_total numeric:=0;
  month_total numeric:=0;
  reason text;
  approver record;
begin
  if actor is null then raise exception 'Authentication required' using errcode='42501'; end if;
  if not (private.has_org_role(p_organization_id,array['owner','admin']::public.membership_role[])
    or private.has_org_permission(p_organization_id,'finance.manage')) then
    raise exception 'Finance management permission required' using errcode='42501'; end if;
  select * into card_row from public.company_payment_cards
    where id=p_card_id and organization_id=p_organization_id for update;
  if not found then raise exception 'Card not found in this organization'; end if;
  if card_row.status in ('revoked','cancelled','expired') then raise exception 'This card cannot have its spending mode changed'; end if;
  update public.company_payment_cards set open_spending_limit=p_enabled,
    status=case when p_enabled and limit_freeze_reason='spending_limit_reached' and status='frozen' then 'active' else status end,
    wallet_status=case when p_enabled and limit_freeze_reason='spending_limit_reached' and status='frozen' then 'not_available' else wallet_status end,
    limit_frozen_at=case when p_enabled and limit_freeze_reason='spending_limit_reached' then null else limit_frozen_at end,
    limit_freeze_reason=case when p_enabled and limit_freeze_reason='spending_limit_reached' then null else limit_freeze_reason end,
    updated_at=now() where id=p_card_id;
  insert into public.company_card_audit_events(organization_id,card_id,actor_user_id,event_type,event_data)
  values(p_organization_id,p_card_id,actor,'open_spending_'||case when p_enabled then 'enabled' else 'disabled' end,
    jsonb_build_object('enabled',p_enabled,'note','ULW policy setting; issuer enforcement requires an integrated provider'));
  if not p_enabled and card_row.status='active' then
    select coalesce(sum(t.amount),0) into day_total from public.financial_transactions t
      where t.card_id=p_card_id and t.status='completed'
        and coalesce(t.occurred_at,t.created_at)::date=current_date
        and t.transaction_type in ('purchase','booking','fee');
    select coalesce(sum(t.amount),0) into month_total from public.financial_transactions t
      where t.card_id=p_card_id and t.status='completed'
        and date_trunc('month',coalesce(t.occurred_at,t.created_at))=date_trunc('month',now())
        and t.transaction_type in ('purchase','booking','fee');
    if card_row.per_transaction_limit is not null and exists(select 1 from public.financial_transactions t
      where t.card_id=p_card_id and t.status='completed' and t.transaction_type in ('purchase','booking','fee')
        and t.amount>=card_row.per_transaction_limit) then reason:='per_transaction_limit_reached';
    elsif card_row.daily_limit is not null and day_total>=card_row.daily_limit then reason:='daily_limit_reached';
    elsif card_row.monthly_limit is not null and month_total>=card_row.monthly_limit then reason:='monthly_limit_reached'; end if;
    if reason is not null then
      update public.company_payment_cards set status='frozen',wallet_status='suspended',
        limit_frozen_at=now(),limit_freeze_reason='spending_limit_reached',updated_at=now()
        where id=p_card_id and status='active';
      insert into public.company_card_audit_events(organization_id,card_id,actor_user_id,event_type,event_data)
      values(p_organization_id,p_card_id,null,'automatic_limit_freeze',
        jsonb_build_object('reason',reason,'day_total',day_total,'month_total',month_total,'triggered_by','open_spending_disabled'));
      insert into public.user_notifications(organization_id,recipient_user_id,notification_type,title,message,related_type,related_id)
      values(p_organization_id,card_row.cardholder_user_id,'card_limit_reached','Company card spending limit reached',
        'Open Spending was disabled and your existing spending has reached a configured limit. Your UnionLinkWare card record is now frozen.',
        'company_card',p_card_id);
      for approver in select distinct m.user_id from public.organization_memberships m
        left join public.organization_permissions p on p.organization_id=m.organization_id and p.user_id=m.user_id
        where m.organization_id=p_organization_id and m.active=true
          and (m.role in ('owner','admin') or p.permission_key='finance.manage')
          and m.user_id<>card_row.cardholder_user_id
      loop
        insert into public.user_notifications(organization_id,recipient_user_id,notification_type,title,message,related_type,related_id)
        values(p_organization_id,approver.user_id,'card_limit_reached','Employee company card automatically frozen',
          'Open Spending was disabled while the employee had already reached a configured spending limit.',
          'company_card',p_card_id);
      end loop;
    end if;
  end if;
end;
$$;
